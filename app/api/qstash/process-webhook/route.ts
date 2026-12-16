import { NextResponse } from "next/server"
import { processInstagramWebhook } from "@/lib/webhook-processor"
import { verifySignatureAppRouter } from "@upstash/qstash/nextjs"
import { supabaseAdmin } from "@/lib/supabase/admin"

export const runtime = 'edge'

async function handler(req: Request) {
  let webhookEventId: string | undefined
  try {
    const body = await req.json()
    webhookEventId = typeof body._webhookEventId === "string" ? body._webhookEventId : undefined
    console.log("[qstash] 🚀 Received webhook from QStash:", JSON.stringify(body).slice(0, 100))

    const result = await processInstagramWebhook(body)

    if (webhookEventId) {
      await supabaseAdmin
        .from("webhook_events")
        .update({ processed: true, processing_error: null })
        .eq("id", webhookEventId)
    }

    return NextResponse.json({ success: true, result })
  } catch (error: any) {
    const message = error?.message || String(error)
    console.error("[qstash] ❌ Process error:", message)

    if (webhookEventId) {
      await supabaseAdmin
        .from("webhook_events")
        .update({ processed: false, processing_error: message })
        .eq("id", webhookEventId)
    }

    // Only ask QStash to retry transient rate-limit or unknown server errors
    if (message.startsWith("TOKEN_EXPIRED:") || message.startsWith("WORKSPACE_INACTIVE:") || message.startsWith("DM_SEND_FAILED:")) {
      return NextResponse.json({ success: false, error: message }, { status: 200 })
    }

    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// Wrap the handler with QStash signature verification lazily so builds without QStash env vars succeed
export async function POST(req: Request) {
  return verifySignatureAppRouter(handler)(req)
}
