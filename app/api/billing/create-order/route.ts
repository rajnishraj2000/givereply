import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { PLANS } from "@/lib/plans"

export const runtime = 'edge'

// POST: Create Dodo Payments subscription checkout session for Pro plan
export async function POST() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    // Prevent already-Pro users from creating duplicate subscriptions
    const { data: profile } = await supabase.from("users").select("plan").eq("id", user.id).maybeSingle()
    if (profile?.plan === "pro") {
      const { data: activeSub } = await supabase
        .from("subscriptions")
        .select("id, current_period_end")
        .eq("user_id", user.id)
        .eq("status", "active")
        .order("current_period_end", { ascending: false })
        .limit(1)
        .maybeSingle()

      if (activeSub && new Date(activeSub.current_period_end) > new Date()) {
        return NextResponse.json(
          { error: "You already have an active Pro subscription" },
          { status: 409 }
        )
      }
    }

    const apiKey = process.env.DODO_PAYMENTS_API_KEY
    const productId = process.env.DODO_PAYMENTS_PRODUCT_ID_PRO
    const returnUrl = process.env.DODO_PAYMENTS_RETURN_URL || process.env.NEXT_PUBLIC_APP_URL + "/dashboard/billing"
    const environment = process.env.DODO_PAYMENTS_ENVIRONMENT || "test_mode"

    if (!apiKey || !productId) {
      return NextResponse.json({ error: "Dodo Payments not configured" }, { status: 500 })
    }

    const baseUrl = environment === "live_mode"
      ? "https://api.dodopayments.com"
      : "https://test.dodopayments.com"

    // Create a subscription checkout session via Dodo Payments API
    const checkoutRes = await fetch(`${baseUrl}/subscriptions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        billing: {
          city: "",
          country: "IN",
          state: "",
          street: "",
          zipcode: "",
        },
        customer: {
          email: user.email || "",
          name: user.user_metadata?.name || user.email || "",
        },
        product_id: productId,
        quantity: 1,
        payment_link: true,
        return_url: returnUrl,
        metadata: {
          user_id: user.id,
          plan: "pro",
        },
      }),
    })

    const checkoutData = await checkoutRes.json()

    if (!checkoutRes.ok) {
      console.error("[billing] Dodo Payments error:", checkoutData)
      return NextResponse.json(
        { error: checkoutData.message || "Failed to create checkout session" },
        { status: 400 }
      )
    }

    return NextResponse.json({
      checkout_url: checkoutData.payment_link,
      subscription_id: checkoutData.subscription_id,
    })
  } catch (error) {
    console.error("[billing] Create checkout error:", error)
    return NextResponse.json({ error: "Failed to create checkout session" }, { status: 500 })
  }
}
