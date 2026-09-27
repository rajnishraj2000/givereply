import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { hmacSHA256 } from "@/lib/edge-crypto"
import { supabaseAdmin } from "@/lib/supabase/admin"

export const runtime = 'edge'

// POST: Verify Razorpay payment and activate Pro plan
export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const body = await req.json()
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body

    // Verify signature
    const keySecret = process.env.RAZORPAY_KEY_SECRET
    if (!keySecret) return NextResponse.json({ error: "Razorpay not configured" }, { status: 500 })

    const expectedSignature = await hmacSHA256(keySecret, `${razorpay_order_id}|${razorpay_payment_id}`)

    if (expectedSignature !== razorpay_signature) {
      console.error(`[billing] Signature Mismatch! Expected: ${expectedSignature}, Got: ${razorpay_signature}`)
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
    }

    console.log(`[billing] Signature verified successfully for user: ${user.id}`)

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
      amount: 299,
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
