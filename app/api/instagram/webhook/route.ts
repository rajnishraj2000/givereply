import { type NextRequest, NextResponse } from "next/server"
import { hmacSHA256, timingSafeEqual } from "@/lib/edge-crypto"

export const runtime = 'edge'

const WEBHOOK_VERIFY_TOKEN = process.env.INSTAGRAM_WEBHOOK_VERIFY_TOKEN
const APP_SECRET = process.env.INSTAGRAM_APP_SECRET

// GET: Meta webhook verification challenge
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const mode = searchParams.get("hub.mode")
  const token = searchParams.get("hub.verify_token")
  const challenge = searchParams.get("hub.challenge")

  console.log("[webhook] GET verification request. mode:", mode, "token_match:", token === WEBHOOK_VERIFY_TOKEN, "challenge:", challenge?.slice(0, 20))

  if (mode === "subscribe" && WEBHOOK_VERIFY_TOKEN && token === WEBHOOK_VERIFY_TOKEN && challenge) {
    console.log("[webhook] ✅ Verification challenge accepted")
    return new NextResponse(challenge, { status: 200 })
  }
  console.warn("[webhook] ❌ Verification rejected. WEBHOOK_VERIFY_TOKEN set:", !!WEBHOOK_VERIFY_TOKEN)
  return NextResponse.json({ error: "Invalid token" }, { status: 403 })
}

// POST: Receive webhook events from Instagram, forward to QStash or process directly
export async function POST(request: NextRequest) {
  const startTime = Date.now()
  try {
    const rawBody = await request.text()
    console.log("[webhook] 📥 POST received. Body length:", rawBody.length, "bytes")

    // Validate signature (fail closed unless explicitly disabled for local debugging)
    const signature = request.headers.get("x-hub-signature-256")
    const skipSigCheck = process.env.DISABLE_WEBHOOK_SIGNATURE_CHECK === "true"
    if (!skipSigCheck) {
      if (!APP_SECRET) {
        console.error("[webhook] ❌ INSTAGRAM_APP_SECRET is not configured — rejecting request")
        return NextResponse.json({ error: "Webhook secret not configured" }, { status: 500 })
      }
      if (!signature) {
        console.warn("[webhook] ❌ Missing x-hub-signature-256 header — rejecting request")
        return NextResponse.json({ error: "Missing signature" }, { status: 401 })
      }
      const hash = await hmacSHA256(APP_SECRET, rawBody)
      const expected = "sha256=" + hash
      const sigMatch = timingSafeEqual(signature, expected)
      console.log("[webhook] Signature check:", sigMatch ? "✅ Valid" : "❌ MISMATCH")
      if (!sigMatch) {
        return NextResponse.json({ error: "Invalid signature" }, { status: 401 })
      }
    } else {
      console.warn("[webhook] ⚠️ Signature verification bypassed (DISABLE_WEBHOOK_SIGNATURE_CHECK=true)")
    }

    const body = JSON.parse(rawBody)
    console.log("[webhook] Parsed body. object:", body.object, "| entries:", body.entry?.length || 0)

    // Log entry details for debugging
    if (body.entry) {
      for (const entry of body.entry) {
        console.log("[webhook] Entry id:", entry.id, "| time:", entry.time)
        if (entry.changes) {
          for (const change of entry.changes) {
            console.log("[webhook]   Change field:", change.field, "| value.text:", change.value?.text?.slice(0, 50), "| value.from.id:", change.value?.from?.id, "| value.media.id:", change.value?.media?.id)
          }
        }
        if (entry.messaging) {
          for (const msg of entry.messaging) {
            console.log("[webhook]   Messaging from:", msg.sender?.id, "| text:", msg.message?.text?.slice(0, 50), "| is_echo:", msg.message?.is_echo)
          }
        }
      }
    }

    // Determine if webhook is actionable (not just echos or deliveries)
    let hasActionableEvent = false
    if (body.entry) {
      for (const entry of body.entry) {
        if (entry.changes) {
          for (const change of entry.changes) {
            if (change.field === "comments") {
              // Ignore comments made by the business itself (like our automated replies)
              if (change.value?.from?.id !== entry.id) {
                hasActionableEvent = true
              }
            }
          }
        }
        if (entry.messaging) {
          for (const msg of entry.messaging) {
            if (msg.message && !msg.message.is_echo) hasActionableEvent = true
            if (msg.postback) hasActionableEvent = true
          }
        }
      }
    }

    if (!hasActionableEvent) {
      console.log("[webhook] Only echos/deliveries found, ignoring to save QStash and DB costs.")
      return NextResponse.json({ ok: true })
    }

    // Keyword pre-filtering using Redis to save QStash costs
    try {
      const { shouldProcessWebhook } = await import("@/lib/webhook-cache")
      let matchedAny = false
      for (const entry of body.entry || []) {
        const igUserId = entry.id
        if (entry.changes) {
          for (const change of entry.changes) {
            if (change.field === "comments" && change.value?.from?.id !== igUserId) {
              const text = change.value?.text || ""
              if (await shouldProcessWebhook(igUserId, text, "comment")) matchedAny = true
            }
          }
        }
        if (entry.messaging) {
          for (const msg of entry.messaging) {
            if (msg.postback) {
              matchedAny = true
            } else if (msg.message && !msg.message.is_echo) {
              matchedAny = true
            }
          }
        }
      }
      if (!matchedAny) {
        console.log("[webhook] No matching automations found in Redis cache, ignoring event.")
        return NextResponse.json({ ok: true })
      }
    } catch (e) {
      console.error("[webhook] Error during keyword pre-filter:", e)
    }

    // Always log the event to Supabase webhook_events first
    const { supabaseAdmin } = await import("@/lib/supabase/admin")
    const { data: insertedEvent, error: insertError } = await supabaseAdmin
      .from("webhook_events")
      .insert({
        event_type: body.object || "instagram",
        payload: body,
        processed: false,
      })
      .select("id")
      .single()

    if (insertError) {
      console.error("[webhook] ❌ Failed to insert webhook_event:", insertError.message)
    } else {
      console.log("[webhook] ✅ Webhook event logged to Supabase:", insertedEvent?.id)
    }

    if (!body.entry) {
      console.log("[webhook] No entries in body, returning OK")
      return NextResponse.json({ ok: true })
    }

    const hasQstash = process.env.QSTASH_TOKEN && process.env.QSTASH_TOKEN !== "xxx"

    // If QStash is configured, forward asynchronously for rate-safe processing
    if (hasQstash) {
      try {
        const { Client } = await import("@upstash/qstash")
        const qstash = new Client({ 
          token: process.env.QSTASH_TOKEN!,
          baseUrl: process.env.QSTASH_URL // Allows using regional endpoints like eu-central-1
        })
        const qstashUrl = `${process.env.NEXT_PUBLIC_APP_URL}/api/qstash/process-webhook`
        console.log("[webhook] Forwarding to QStash:", qstashUrl)
        await qstash.publishJSON({
          url: qstashUrl,
          body: { ...body, _webhookEventId: insertedEvent?.id },
        })
        console.log("[webhook] ✅ Queued via QStash in", Date.now() - startTime, "ms")
        return NextResponse.json({ success: true, queued: true }, { status: 200 })
      } catch (qstashErr: any) {
        console.warn("[webhook] ⚠️ QStash enqueue failed, falling back to direct processing:", qstashErr?.message || qstashErr)
      }
    }

    // Direct processing (when QStash is not configured or in development)
    console.log("[webhook] Processing event directly (no QStash)...")
    const { processInstagramWebhook } = await import("@/lib/webhook-processor")
    try {
      const result = await processInstagramWebhook(body)
      console.log("[webhook] ✅ Direct processing complete in", Date.now() - startTime, "ms. Result:", JSON.stringify(result))
      if (insertedEvent?.id) {
        await supabaseAdmin.from("webhook_events")
          .update({ processed: true, processing_error: null })
          .eq("id", insertedEvent.id)
      }
      return NextResponse.json({ success: true, direct: true }, { status: 200 })
    } catch (procErr: any) {
      const errMsg = procErr?.message || String(procErr)
      console.error("[webhook] ❌ Direct processing error:", errMsg)
      if (insertedEvent?.id) {
        await supabaseAdmin.from("webhook_events")
          .update({ processed: false, processing_error: errMsg })
          .eq("id", insertedEvent.id)
      }
      return NextResponse.json({ success: false, error: errMsg }, { status: 200 })
    }
  } catch (error: any) {
    console.error("[webhook] ❌ Error:", error?.message || error, "| Stack:", error?.stack?.slice(0, 300))
    return NextResponse.json({ success: true }, { status: 200 }) // Always return 200 to Meta
  }
}
