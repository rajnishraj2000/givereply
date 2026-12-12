import { type NextRequest, NextResponse } from "next/server"
import { Webhooks } from "@dodopayments/nextjs"
import { supabaseAdmin } from "@/lib/supabase/admin"
import { PLANS } from "@/lib/plans"

export const runtime = 'edge'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// POST: Dodo Payments webhook for subscription lifecycle events
// Uses Standard Webhooks verification (webhook-id, webhook-timestamp, webhook-signature) via @dodopayments/nextjs
export async function POST(req: NextRequest) {
  const webhookSecret = process.env.DODO_PAYMENTS_WEBHOOK_KEY
  if (!webhookSecret) {
    console.error("[dodo-webhook] DODO_PAYMENTS_WEBHOOK_KEY is not configured — rejecting request")
    return NextResponse.json({ error: "Webhook secret not configured" }, { status: 500 })
  }

  const webhookHandler = Webhooks({
    webhookKey: webhookSecret,
    onPayload: async (payload) => {
      const eventType = payload.type
      const data = payload.data as Record<string, any>

      console.log(`[dodo-webhook] Event: ${eventType}`)

      // Log verified webhook event for audit trail
      await supabaseAdmin.from("webhook_events").insert({
        event_type: eventType,
        payload,
        processed: true,
      })

      const rawUserId = data?.metadata?.user_id
      const userId = typeof rawUserId === "string" && UUID_REGEX.test(rawUserId) ? rawUserId : null

      switch (eventType) {
        case "subscription.active": {
          if (!userId) {
            console.warn("[dodo-webhook] subscription.active missing or invalid user_id in metadata")
            return
          }

          const subscriptionId = typeof data.subscription_id === "string" ? data.subscription_id : null
          const customerId = typeof data.customer?.customer_id === "string" ? data.customer.customer_id : null

          await supabaseAdmin
            .from("users")
            .update({
              plan: "pro",
              ...(customerId ? { dodo_customer_id: customerId } : {}),
              updated_at: new Date().toISOString(),
            })
            .eq("id", userId)

          // Idempotency check before inserting subscription row
          const existingSub = subscriptionId
            ? (await supabaseAdmin
                .from("subscriptions")
                .select("id")
                .eq("dodo_subscription_id", subscriptionId)
                .maybeSingle()).data
            : null

          if (!existingSub) {
            await supabaseAdmin.from("subscriptions").insert({
              user_id: userId,
              dodo_subscription_id: subscriptionId,
              dodo_payment_id: typeof data.payment_id === "string" ? data.payment_id : null,
              plan: "pro",
              status: "active",
              amount: PLANS.pro.price,
              currency: "INR",
              current_period_start: new Date().toISOString(),
              current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
            })
          }

          // Update workspace limits — 0 = unlimited
          await supabaseAdmin
            .from("workspaces")
            .update({ dm_limit_month: 0 })
            .eq("user_id", userId)

          console.log(`[dodo-webhook] Upgraded user ${userId} to Pro plan`)
          break
        }

        case "subscription.cancelled":
        case "subscription.expired":
        case "subscription.failed": {
          if (!userId) {
            console.warn("[dodo-webhook] Subscription event missing or invalid user_id in metadata")
            return
          }

          await supabaseAdmin.from("users").update({ plan: "free", updated_at: new Date().toISOString() }).eq("id", userId)
          await supabaseAdmin
            .from("subscriptions")
            .update({ status: eventType === "subscription.expired" ? "expired" : "cancelled", updated_at: new Date().toISOString() })
            .eq("user_id", userId)
            .eq("status", "active")
          await supabaseAdmin.from("workspaces").update({ dm_limit_month: 1000 }).eq("user_id", userId)
          console.log(`[dodo-webhook] Downgraded user ${userId} to free plan (${eventType})`)
          break
        }

        case "payment.succeeded": {
          if (!userId) return

          await supabaseAdmin
            .from("subscriptions")
            .update({
              current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
              updated_at: new Date().toISOString(),
            })
            .eq("user_id", userId)
            .eq("status", "active")

          console.log(`[dodo-webhook] Extended subscription for user ${userId}`)
          break
        }

        case "payment.failed": {
          console.warn("[dodo-webhook] Payment failed:", JSON.stringify(data).substring(0, 500))
          break
        }

        default:
          console.log(`[dodo-webhook] Unhandled event type: ${eventType}`)
      }
    },
  })

  return webhookHandler(req)
}
