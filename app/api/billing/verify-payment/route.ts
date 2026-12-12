import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { supabaseAdmin } from "@/lib/supabase/admin"
import { PLANS } from "@/lib/plans"

export const runtime = 'edge'

// POST: Verify Dodo Payments subscription and activate Pro plan
// Called after user is redirected back from Dodo checkout
export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const body = await req.json()
    const { subscription_id } = body

    if (!subscription_id || typeof subscription_id !== "string") {
      return NextResponse.json(
        { error: "Missing subscription_id" },
        { status: 400 }
      )
    }

    const apiKey = process.env.DODO_PAYMENTS_API_KEY
    const environment = process.env.DODO_PAYMENTS_ENVIRONMENT || "test_mode"

    if (!apiKey) {
      return NextResponse.json({ error: "Dodo Payments not configured" }, { status: 500 })
    }

    const baseUrl = environment === "live_mode"
      ? "https://api.dodopayments.com"
      : "https://test.dodopayments.com"

    // Fetch subscription details from Dodo Payments API
    const subRes = await fetch(`${baseUrl}/subscriptions/${subscription_id}`, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    })
    const subData = await subRes.json()

    if (!subRes.ok) {
      console.error("[billing] Dodo subscription fetch failed:", subData)
      return NextResponse.json({ error: "Subscription verification failed" }, { status: 400 })
    }

    // Verify the subscription is active
    if (subData.status !== "active") {
      console.log(`[billing] Subscription ${subscription_id} status: ${subData.status} (not active yet)`)
      return NextResponse.json({ 
        success: false, 
        status: subData.status,
        message: "Subscription is not yet active. It will be activated via webhook." 
      })
    }

    // Verify the user_id in metadata is present and matches the authenticated user
    const metadataUserId = subData.metadata?.user_id
    if (!metadataUserId || metadataUserId !== user.id) {
      console.error(`[billing] User mismatch: auth=${user.id}, metadata=${metadataUserId}`)
      return NextResponse.json({ error: "User mismatch" }, { status: 403 })
    }

    // Idempotency — check if this subscription was already processed
    const { data: existingSub } = await supabaseAdmin
      .from("subscriptions")
      .select("id")
      .eq("dodo_subscription_id", subscription_id)
      .maybeSingle()

    if (existingSub) {
      console.warn(`[billing] Duplicate verification attempt: ${subscription_id}`)
      return NextResponse.json({ success: true, message: "Subscription already processed" })
    }

    // Activate Pro plan
    const { error: userError } = await supabaseAdmin.from("users").upsert({
      id: user.id,
      email: user.email,
      plan: "pro",
      updated_at: new Date().toISOString(),
    })
    if (userError) console.error("[billing] Failed to update user plan:", userError)

    // Create subscription record
    const { error: subError } = await supabaseAdmin.from("subscriptions").insert({
      user_id: user.id,
      dodo_subscription_id: subscription_id,
      dodo_payment_id: subData.payment_id || null,
      plan: "pro",
      status: "active",
      amount: PLANS.pro.price,
      currency: "INR",
      current_period_start: new Date().toISOString(),
      current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    })
    if (subError) console.error("[billing] Failed to insert subscription:", subError)

    // Update workspace limits — 0 = unlimited
    const { error: wsError } = await supabaseAdmin.from("workspaces")
      .update({ dm_limit_month: 0 })
      .eq("user_id", user.id)
    if (wsError) console.error("[billing] Failed to update workspace:", wsError)

    console.log(`[billing] Database successfully updated for user: ${user.id}`)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[billing] Verify payment error:", error)
    return NextResponse.json({ error: "Verification failed" }, { status: 500 })
  }
}
