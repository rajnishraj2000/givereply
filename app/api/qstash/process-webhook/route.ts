import { NextResponse } from "next/server"
import { processInstagramWebhook } from "@/lib/webhook-processor"
import { verifySignatureAppRouter } from "@upstash/qstash/nextjs"

export const runtime = 'edge'

async function handler(req: Request) {
  try {
    const body = await req.json()
    console.log("[qstash] 🚀 Received webhook from QStash:", JSON.stringify(body).slice(0, 100))

    const result = await processInstagramWebhook(body)

    return NextResponse.json({ success: true, result })
  } catch (error) {
    console.error("[qstash] ❌ Process error:", error)
    return NextResponse.json({ error: "Processing failed" }, { status: 500 })
  }
}

// Wrap the handler with QStash signature verification lazily so builds without QStash env vars succeed
export async function POST(req: Request) {
  return verifySignatureAppRouter(handler)(req)
}
