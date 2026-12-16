import { type NextRequest, NextResponse } from "next/server"
import { Webhooks } from "@dodopayments/nextjs"
import { supabaseAdmin } from "@/lib/supabase/admin"
import { PLANS } from "@/lib/plans"
import { extractSubscriptionPeriodAndAmount, isConfiguredEnvValue } from "@/lib/dodo"

export const runtime = 'edge'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// POST: Dodo Payments webhook for subscription lifecycle events
// Uses Standard Webhooks verification (webhook-id, webhook-timestamp, webhook-signature) via @dodopayments/nextjs
export async function POST(req: NextRequest) {
  const webhookSecret = process.env.DODO_PAYMENTS_WEBHOOK_KEY
  if (!isConfiguredEnvValue(webhookSecret)) {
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
        case "subscription.active":
        case "subscription.renewed": {
          if (!userId) {
            console.warn(`[dodo-webhook] ${eventType} missing or invalid user_id in metadata`)
            return
          }

          const subscriptionId = typeof data.subscription_id === "string" ? data.subscription_id : null
          const customerId = typeof data.customer?.customer_id === "string" ? data.customer.customer_id : null
          const paymentId = typeof data.payment_id === "string" ? data.payment_id : null
          const { amount, currency, currentPeriodStart, currentPeriodEnd, billingInterval } =
            extractSubscriptionPeriodAndAmount(data)

          await supabaseAdmin
            .from("users")
            .update({
              plan: "pro",
              ...(customerId ? { dodo_customer_id: customerId } : {}),
              updated_at: new Date().toISOString(),
            })
            .eq("id", userId)

          const existingSub = subscriptionId
            ? (await supabaseAdmin
                .from("subscriptions")
                .select("id")
                .eq("dodo_subscription_id", subscriptionId)
                .maybeSingle()).data
            : null

          if (existingSub) {
            await supabaseAdmin
              .from("subscriptions")
              .update({
                status: "active",
                ...(paymentId ? { dodo_payment_id: paymentId } : {}),
                amount,
                currency,
                current_period_start: currentPeriodStart,
                current_period_end: currentPeriodEnd,
                updated_at: new Date().toISOString(),
              })
              .eq("id", existingSub.id)
          } else {
            await supabaseAdmin.from("subscriptions").insert({
              user_id: userId,
              dodo_subscription_id: subscriptionId,
              dodo_payment_id: paymentId,
              plan: "pro",
              status: "active",
              amount,
              currency,
              current_period_start: currentPeriodStart,
              current_period_end: currentPeriodEnd,
            })
          }

          // Update workspace limits — 0 = unlimited
          await supabaseAdmin
            .from("workspaces")
            .update({ dm_limit_month: 0 })
            .eq("user_id", userId)

          console.log(`[dodo-webhook] Activated/renewed Pro (${billingInterval}) for user ${userId}`)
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

          const subscriptionId = typeof data.subscription_id === "string" ? data.subscription_id : null
          const activeQuery = subscriptionId
            ? supabaseAdmin
                .from("subscriptions")
                .select("id, amount, current_period_end")
                .eq("dodo_subscription_id", subscriptionId)
                .maybeSingle()
            : supabaseAdmin
                .from("subscriptions")
                .select("id, amount, current_period_end")
                .eq("user_id", userId)
                .eq("status", "active")
                .order("current_period_end", { ascending: false })
                .limit(1)
                .maybeSingle()

          const { data: activeSub } = await activeQuery
          if (!activeSub) return

          const isYearly =
            activeSub.amount >= PLANS.pro.yearlyPrice ||
            data?.metadata?.billing_interval === "yearly"
          const candidateEndMs = Date.now() + (isYearly ? 365 : 30) * 24 * 60 * 60 * 1000
          const existingEndMs = activeSub.current_period_end
            ? Date.parse(activeSub.current_period_end)
            : 0
          const nextEnd = new Date(Math.max(candidateEndMs, existingEndMs)).toISOString()

          await supabaseAdmin
            .from("subscriptions")
            .update({
              current_period_end: nextEnd,
              ...(typeof data.payment_id === "string" ? { dodo_payment_id: data.payment_id } : {}),
              updated_at: new Date().toISOString(),
            })
            .eq("id", activeSub.id)

          console.log(`[dodo-webhook] Verified payment extension for user ${userId}`)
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
