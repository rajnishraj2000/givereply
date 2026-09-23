import crypto from "node:crypto"
import { type NextRequest, NextResponse } from "next/server"

export const runtime = 'edge'

const WEBHOOK_VERIFY_TOKEN = process.env.INSTAGRAM_WEBHOOK_VERIFY_TOKEN
const APP_SECRET = process.env.INSTAGRAM_APP_SECRET

// GET: Meta webhook verification challenge
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const mode = searchParams.get("hub.mode")
  const token = searchParams.get("hub.verify_token")
  const challenge = searchParams.get("hub.challenge")

  if (mode === "subscribe" && WEBHOOK_VERIFY_TOKEN && token === WEBHOOK_VERIFY_TOKEN && challenge) {
    console.log("[webhook] ✅ Verification challenge accepted")
    return new NextResponse(challenge, { status: 200 })
  }
  return NextResponse.json({ error: "Invalid token" }, { status: 403 })
}

// POST: Receive webhook events from Instagram, forward to QStash
export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text()

    // Validate signature
    const signature = request.headers.get("x-hub-signature-256")
    if (APP_SECRET && signature) {
      const expected = "sha256=" + crypto.createHmac("sha256", APP_SECRET).update(rawBody, "utf8").digest("hex")
      if (signature !== expected) {
        console.error("[webhook] Invalid signature")
        if (process.env.DISABLE_WEBHOOK_SIGNATURE_CHECK !== "true") {
          return NextResponse.json({ error: "Invalid signature" }, { status: 401 })
        }
      }
    }

    const body = JSON.parse(rawBody)
    if (!body.entry) return NextResponse.json({ ok: true })

    // If QStash is configured, forward asynchronously for rate-safe processing
    if (process.env.QSTASH_TOKEN) {
      const { Client } = await import("@upstash/qstash")
      const qstash = new Client({ token: process.env.QSTASH_TOKEN })
      await qstash.publishJSON({
        url: `${process.env.NEXT_PUBLIC_APP_URL}/api/qstash/process-webhook`,
        body,
      })
    } else {
      // Direct processing (for development without QStash)
      console.log("[webhook] QStash not configured, logging event")
      // Import admin client dynamically to avoid edge runtime issues
      const { supabaseAdmin } = await import("@/lib/supabase/admin")
      await supabaseAdmin.from("webhook_events").insert({
        event_type: body.object || "instagram",
        payload: body,
        processed: false,
      })
    }

    return NextResponse.json({ success: true }, { status: 200 })
  } catch (error) {
    console.error("[webhook] Error:", error)
    return NextResponse.json({ success: true }, { status: 200 }) // Always return 200 to Meta
  }
}
