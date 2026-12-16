import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import {
  getDodoBaseUrl,
  getDodoProProductIds,
  isConfiguredEnvValue,
  parseBillingInterval,
} from "@/lib/dodo"

export const runtime = 'edge'

// POST: Create Dodo Payments subscription checkout session for Pro plan (monthly or yearly)
export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    let body: Record<string, unknown> = {}
    try {
      body = await req.json()
    } catch {
      // Allow empty POST body (defaults to monthly)
    }
    const interval = parseBillingInterval(body?.interval)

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
    const { monthlyProductId, yearlyProductId } = getDodoProProductIds()
    const productId = interval === "yearly" ? yearlyProductId : monthlyProductId
    const returnUrl = process.env.DODO_PAYMENTS_RETURN_URL || process.env.NEXT_PUBLIC_APP_URL + "/dashboard/billing"

    if (!isConfiguredEnvValue(apiKey)) {
      return NextResponse.json({ error: "Dodo Payments API key not configured" }, { status: 500 })
    }

    if (!productId) {
      return NextResponse.json(
        {
          error:
            interval === "yearly"
              ? "Yearly Pro plan (DODO_PAYMENTS_PRODUCT_ID_PRO_YEARLY) is not configured"
              : "Monthly Pro plan product ID is not configured",
        },
        { status: 500 }
      )
    }

    const baseUrl = getDodoBaseUrl()

    // Create a subscription checkout session via Dodo Payments API
    const checkoutRes = await fetch(`${baseUrl}/checkouts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        product_cart: [
          {
            product_id: productId,
            quantity: 1,
          },
        ],
        customer: {
          email: user.email || "",
          name: user.user_metadata?.name || user.email || "",
        },
        // Override Dodo's default ₹15,000 INR e-mandate floor (in paise) with FX-safe ceilings:
        // ₹600 for $5/mo monthly, ₹5,500 for $48/yr yearly
        mandate_min_amount_inr_paise: interval === "yearly" ? 550000 : 60000,
        return_url: returnUrl,
        metadata: {
          user_id: user.id,
          plan: "pro",
          billing_interval: interval,
        },
      }),
    })

    const checkoutData = await checkoutRes.json()

    if (!checkoutRes.ok || !checkoutData.checkout_url) {
      console.error("[billing] Dodo Payments error:", checkoutData)
      return NextResponse.json(
        { error: checkoutData.message || "Failed to create checkout session" },
        { status: 400 }
      )
    }

    return NextResponse.json({
      checkout_url: checkoutData.checkout_url,
      session_id: checkoutData.session_id,
    })
  } catch (error) {
    console.error("[billing] Create checkout error:", error)
    return NextResponse.json({ error: "Failed to create checkout session" }, { status: 500 })
  }
}
