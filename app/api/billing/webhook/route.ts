import crypto from "node:crypto"
import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase/admin"

export const runtime = 'edge'

// POST: Razorpay webhook for subscription lifecycle events
export async function POST(req: Request) {
  try {
    const rawBody = await req.text()

    // Verify webhook signature
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET
    if (webhookSecret) {
      const signature = req.headers.get("x-razorpay-signature")
      const expected = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest("hex")
      if (signature !== expected) {
        return NextResponse.json({ error: "Invalid signature" }, { status: 401 })
      }
    }

    const body = JSON.parse(rawBody)
    const event = body.event
    const payload = body.payload

    console.log(`[razorpay-webhook] Event: ${event}`)

    switch (event) {
      case "payment.captured": {
        // Payment successful — plan already activated via verify-payment
        break
      }
      case "subscription.cancelled":
      case "subscription.halted": {
        // Downgrade user to free
        const notes = payload.subscription?.entity?.notes
        const userId = notes?.user_id
        if (userId) {
          await supabaseAdmin.from("users").update({ plan: "free" }).eq("id", userId)
          await supabaseAdmin.from("subscriptions").update({ status: "cancelled" }).eq("user_id", userId).eq("status", "active")
          await supabaseAdmin.from("workspaces").update({ dm_limit_month: 1000 }).eq("user_id", userId)
        }
        break
      }
      case "payment.failed": {
        console.warn("[razorpay-webhook] Payment failed:", payload)
        break
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[razorpay-webhook] Error:", error)
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 })
  }
}
