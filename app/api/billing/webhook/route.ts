import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase/admin"
import { hmacSHA256, timingSafeEqual } from "@/lib/edge-crypto"

export const runtime = 'edge'

// POST: Dodo Payments webhook for subscription lifecycle events
export async function POST(req: Request) {
  try {
    const rawBody = await req.text()

    // Webhook signature verification is MANDATORY
    const webhookSecret = process.env.DODO_PAYMENTS_WEBHOOK_KEY
    if (!webhookSecret) {
      console.error("[dodo-webhook] DODO_PAYMENTS_WEBHOOK_KEY is not configured — rejecting request")
      return NextResponse.json({ error: "Webhook secret not configured" }, { status: 500 })
    }

    const signature = req.headers.get("webhook-signature")
    if (!signature) {
      return NextResponse.json({ error: "Missing signature header" }, { status: 401 })
    }

    const expected = await hmacSHA256(webhookSecret, rawBody)
    if (!timingSafeEqual(signature, expected)) {
      console.error("[dodo-webhook] Invalid signature — rejecting request")
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 })
    }

    const body = JSON.parse(rawBody)
    const eventType = body.type
    const data = body.data

    console.log(`[dodo-webhook] Event: ${eventType}`)

    // Log raw webhook events for audit trail
    await supabaseAdmin.from("webhook_events").insert({
      event_type: eventType,
      payload: body,
      processed: false,
    })

    switch (eventType) {
      case "subscription.active": {
        // Subscription activated — upgrade user to Pro
        const userId = data?.metadata?.user_id
        if (userId && typeof userId === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) {
          // Upgrade user plan
          await supabaseAdmin.from("users").upsert({
            id: userId,
            plan: "pro",
            updated_at: new Date().toISOString(),
          })

          // Create/update subscription record
          await supabaseAdmin.from("subscriptions").insert({
            user_id: userId,
            dodo_subscription_id: data.subscription_id || null,
            dodo_payment_id: data.payment_id || null,
            plan: "pro",
            status: "active",
            amount: 299,
            currency: "INR",
            current_period_start: new Date().toISOString(),
            current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          })

          // Update workspace limits — 0 = unlimited
          await supabaseAdmin.from("workspaces")
            .update({ dm_limit_month: 0 })
            .eq("user_id", userId)

          console.log(`[dodo-webhook] Upgraded user ${userId} to Pro plan`)
        } else {
          console.warn("[dodo-webhook] subscription.active event missing or invalid user_id in metadata")
        }
        break
      }

      case "subscription.cancelled":
      case "subscription.expired":
      case "subscription.failed": {
        // Downgrade user to Free
        const userId = data?.metadata?.user_id
        if (userId && typeof userId === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) {
          await supabaseAdmin.from("users").update({ plan: "free" }).eq("id", userId)
          await supabaseAdmin.from("subscriptions").update({ status: "cancelled" }).eq("user_id", userId).eq("status", "active")
          await supabaseAdmin.from("workspaces").update({ dm_limit_month: 1000 }).eq("user_id", userId)
          console.log(`[dodo-webhook] Downgraded user ${userId} to free plan`)
        } else {
          console.warn("[dodo-webhook] Subscription event missing or invalid user_id in metadata")
        }
        break
      }

      case "payment.succeeded": {
        // Recurring payment succeeded — extend subscription
        const userId = data?.metadata?.user_id
        if (userId && typeof userId === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) {
          // Extend the active subscription's period
          await supabaseAdmin.from("subscriptions")
            .update({
              current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
              updated_at: new Date().toISOString(),
            })
            .eq("user_id", userId)
            .eq("status", "active")

          console.log(`[dodo-webhook] Extended subscription for user ${userId}`)
        }
        break
      }

      case "payment.failed": {
        console.warn("[dodo-webhook] Payment failed:", JSON.stringify(data).substring(0, 500))
        break
      }

      default:
        console.log(`[dodo-webhook] Unhandled event type: ${eventType}`)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[dodo-webhook] Error:", error)
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 })
  }
}
