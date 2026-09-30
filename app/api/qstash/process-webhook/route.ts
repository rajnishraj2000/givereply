import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase/admin"
import { processInstagramWebhook } from "@/lib/webhook-processor"

export const runtime = 'edge'

export async function POST(req: Request) {
  try {
    const body = await req.json()

    // Log the webhook event
    await supabaseAdmin.from("webhook_events").insert({
      event_type: body.object || "instagram",
      payload: body,
      processed: false,
    })

    const result = await processInstagramWebhook(body)

    // Mark event as processed
    await supabaseAdmin.from("webhook_events").update({ processed: true }).eq("payload->>object", "instagram")

    return NextResponse.json({ success: true, result })
  } catch (error) {
    console.error("[qstash] Process error:", error)
    return NextResponse.json({ error: "Processing failed" }, { status: 500 })
  }
}
