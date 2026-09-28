import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { hmacSHA256, timingSafeEqual, toBase64 } from "@/lib/edge-crypto"
import { supabaseAdmin } from "@/lib/supabase/admin"
import { PLANS } from "@/lib/plans"

export const runtime = 'edge'

// POST: Verify Razorpay payment and activate Pro plan
export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const body = await req.json()
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body

    // --- FIX #3: Validate all required fields are present and non-empty ---
    if (
      !razorpay_order_id || typeof razorpay_order_id !== "string" ||
      !razorpay_payment_id || typeof razorpay_payment_id !== "string" ||
      !razorpay_signature || typeof razorpay_signature !== "string"
    ) {
      return NextResponse.json(
        { error: "Missing required payment fields" },
        { status: 400 }
      )
    }

    // Verify signature
    const keyId = process.env.RAZORPAY_KEY_ID
    const keySecret = process.env.RAZORPAY_KEY_SECRET
    if (!keySecret || !keyId) {
      return NextResponse.json({ error: "Razorpay not configured" }, { status: 500 })
    }

    const expectedSignature = await hmacSHA256(keySecret, `${razorpay_order_id}|${razorpay_payment_id}`)

    // --- FIX #4: Use timing-safe comparison to prevent side-channel attacks ---
    if (!timingSafeEqual(expectedSignature, razorpay_signature)) {
      console.error(`[billing] Signature mismatch for user: ${user.id}, order: ${razorpay_order_id}`)
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
    }

    console.log(`[billing] Signature verified successfully for user: ${user.id}`)

    // --- FIX #2: Idempotency — reject if this payment_id was already processed ---
    const { data: existingSub } = await supabaseAdmin
      .from("subscriptions")
      .select("id")
      .eq("razorpay_payment_id", razorpay_payment_id)
      .maybeSingle()

    if (existingSub) {
      console.warn(`[billing] Duplicate payment verification attempt: ${razorpay_payment_id}`)
      return NextResponse.json({ success: true, message: "Payment already processed" })
    }

    // --- Server-side amount verification: confirm payment amount with Razorpay API ---
    const paymentRes = await fetch(`https://api.razorpay.com/v1/payments/${razorpay_payment_id}`, {
      headers: {
        Authorization: "Basic " + toBase64(`${keyId}:${keySecret}`),
      },
    })
    const paymentData = await paymentRes.json()

    if (paymentData.error) {
      console.error("[billing] Razorpay payment fetch failed:", paymentData.error)
      return NextResponse.json({ error: "Payment verification failed" }, { status: 400 })
    }

    const expectedAmountPaise = PLANS.pro.price * 100 // ₹299 → 29900 paise
    if (paymentData.amount !== expectedAmountPaise || paymentData.currency !== "INR") {
      console.error(
        `[billing] Amount mismatch! Expected: ${expectedAmountPaise} INR, Got: ${paymentData.amount} ${paymentData.currency}`
      )
      return NextResponse.json({ error: "Payment amount mismatch" }, { status: 400 })
    }

    if (paymentData.status !== "captured") {
      console.error(`[billing] Payment not captured. Status: ${paymentData.status}`)
      return NextResponse.json({ error: "Payment not captured" }, { status: 400 })
    }

    // Activate Pro plan (upsert ensures the user row is created if missing)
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
      razorpay_payment_id,
      plan: "pro",
      status: "active",
      amount: PLANS.pro.price,
      currency: "INR",
      current_period_start: new Date().toISOString(),
      current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    })
    if (subError) console.error("[billing] Failed to insert subscription:", subError)

    // Update workspace limits
    const { error: wsError } = await supabaseAdmin.from("workspaces")
      .update({ dm_limit_month: 0 }) // 0 = unlimited
      .eq("user_id", user.id)
    if (wsError) console.error("[billing] Failed to update workspace:", wsError)

    console.log(`[billing] Database successfully updated for user: ${user.id}`)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[billing] Verify payment error:", error)
    return NextResponse.json({ error: "Verification failed" }, { status: 500 })
  }
}
