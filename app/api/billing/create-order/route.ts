import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { toBase64 } from "@/lib/edge-crypto"
import { PLANS } from "@/lib/plans"

export const runtime = 'edge'

// POST: Create Razorpay order for Pro plan
export async function POST() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    // --- FIX #7: Prevent already-Pro users from creating duplicate orders ---
    const { data: profile } = await supabase.from("users").select("plan").eq("id", user.id).maybeSingle()
    if (profile?.plan === "pro") {
      // Check if they have an active subscription that hasn't expired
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

    const keyId = process.env.RAZORPAY_KEY_ID
    const keySecret = process.env.RAZORPAY_KEY_SECRET

    if (!keyId || !keySecret) {
      return NextResponse.json({ error: "Razorpay not configured" }, { status: 500 })
    }

    // Use plan price from single source of truth
    const amountPaise = PLANS.pro.price * 100

    // Create order via Razorpay API
    const orderRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Basic " + toBase64(`${keyId}:${keySecret}`),
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt: `rcpt_${Date.now()}_${user.id.substring(0, 8)}`,
        notes: {
          user_id: user.id,
          plan: "pro",
        },
      }),
    })

    const orderData = await orderRes.json()

    if (orderData.error) {
      return NextResponse.json({ error: orderData.error.description }, { status: 400 })
    }

    return NextResponse.json({
      order_id: orderData.id,
      amount: orderData.amount,
      currency: orderData.currency,
      key_id: keyId,
    })
  } catch (error) {
    console.error("[billing] Create order error:", error)
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 })
  }
}
