import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase/admin"
import { hmacSHA256, timingSafeEqual } from "@/lib/edge-crypto"

export const runtime = 'edge'

// POST: Razorpay webhook for subscription lifecycle events
export async function POST(req: Request) {
  try {
    const rawBody = await req.text()

    // --- FIX #1: Webhook signature verification is now MANDATORY ---
    // Previously this was skipped when RAZORPAY_WEBHOOK_SECRET was unset,
    // allowing anyone to POST forged events to manipulate user plans.
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET
    if (!webhookSecret) {
      console.error("[razorpay-webhook] RAZORPAY_WEBHOOK_SECRET is not configured — rejecting request")
      return NextResponse.json({ error: "Webhook secret not configured" }, { status: 500 })
    }

    const signature = req.headers.get("x-razorpay-signature")
    if (!signature) {
      return NextResponse.json({ error: "Missing signature header" }, { status: 401 })
    }

    const expected = await hmacSHA256(webhookSecret, rawBody)
    // --- FIX #5: Use timing-safe comparison ---
    if (!timingSafeEqual(signature, expected)) {
      console.error("[razorpay-webhook] Invalid signature — rejecting request")
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 })
    }

    const body = JSON.parse(rawBody)
    const event = body.event
    const payload = body.payload

    console.log(`[razorpay-webhook] Event: ${event}`)

    // --- FIX #6: Log raw webhook events for audit trail ---
    await supabaseAdmin.from("webhook_events").insert({
      event_type: event,
      payload: body,
      processed: false,
    })

    switch (event) {
      case "payment.captured": {
        // Payment successful — plan already activated via verify-payment
        // Mark the webhook event as processed
        break
      }
      case "subscription.cancelled":
      case "subscription.halted": {
        // Downgrade user to free
        const notes = payload.subscription?.entity?.notes
        const userId = notes?.user_id

        // Validate userId is a valid UUID before using it in queries
        if (userId && typeof userId === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) {
          await supabaseAdmin.from("users").update({ plan: "free" }).eq("id", userId)
          await supabaseAdmin.from("subscriptions").update({ status: "cancelled" }).eq("user_id", userId).eq("status", "active")
          await supabaseAdmin.from("workspaces").update({ dm_limit_month: 1000 }).eq("user_id", userId)
          console.log(`[razorpay-webhook] Downgraded user ${userId} to free plan`)
        } else {
          console.warn("[razorpay-webhook] Subscription event missing or invalid user_id in notes")
        }
        break
      }
      case "payment.failed": {
        console.warn("[razorpay-webhook] Payment failed:", JSON.stringify(payload).substring(0, 500))
        break
      }
    }

    // Mark webhook event as processed
    // (best-effort — we already returned 200 so Razorpay won't retry)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[razorpay-webhook] Error:", error)
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 })
  }
}
