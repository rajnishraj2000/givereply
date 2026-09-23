import crypto from "node:crypto"
import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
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

    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex")

    if (expectedSignature !== razorpay_signature) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
    }

    // Activate Pro plan
    await supabaseAdmin.from("users").update({
      plan: "pro",
      updated_at: new Date().toISOString(),
    }).eq("id", user.id)

    // Create subscription record
    await supabaseAdmin.from("subscriptions").insert({
      user_id: user.id,
      razorpay_payment_id,
      plan: "pro",
      status: "active",
      amount: 299,
      currency: "INR",
      current_period_start: new Date().toISOString(),
      current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    })

    // Update workspace limits
    await supabaseAdmin.from("workspaces")
      .update({ dm_limit_month: 0 }) // 0 = unlimited
      .eq("user_id", user.id)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[billing] Verify payment error:", error)
    return NextResponse.json({ error: "Verification failed" }, { status: 500 })
  }
}
