import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { toBase64 } from "@/lib/edge-crypto"

export const runtime = 'edge'

// POST: Create Razorpay order for Pro plan
export async function POST() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const keyId = process.env.RAZORPAY_KEY_ID
    const keySecret = process.env.RAZORPAY_KEY_SECRET

    if (!keyId || !keySecret) {
      return NextResponse.json({ error: "Razorpay not configured" }, { status: 500 })
    }

    // Create order via Razorpay API
    const orderRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Basic " + toBase64(`${keyId}:${keySecret}`),
      },
      body: JSON.stringify({
        amount: 29900, // ₹299 in paise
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
