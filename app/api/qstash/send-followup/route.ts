import { NextResponse } from "next/server"
import { verifySignatureAppRouter } from "@upstash/qstash/nextjs"
import { supabaseAdmin } from "@/lib/supabase/admin"
import { sendTextDM } from "@/lib/instagram-api"

export const runtime = 'edge'

async function handler(req: Request) {
  try {
    const body = await req.json()
    const { workspace_id, recipient_id, message, access_token, automation_id, user_plan } = body

    if (!recipient_id || !message || !access_token) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 })
    }

    // 1. Prevent bot loops: never send automated follow-ups to registered workspace business accounts
    const { data: allWorkspaces } = await supabaseAdmin.from("workspaces").select("ig_user_id")
    const workspaceIgUserIds = new Set(allWorkspaces?.map(w => w.ig_user_id).filter(Boolean))
    if (workspaceIgUserIds.has(recipient_id)) {
      console.log(`[follow-up] 🛑 Recipient ${recipient_id} is a registered workspace account. Skipping to prevent loops.`)
      return NextResponse.json({ skipped: true, reason: "workspace_account" }, { status: 200 })
    }

    if (workspace_id) {
      // 2. Check if contact has opted out (STOP / UNSUBSCRIBE)
      const { data: contact } = await supabaseAdmin
        .from("contacts")
        .select("tags")
        .eq("workspace_id", workspace_id)
        .eq("ig_user_id", recipient_id)
        .maybeSingle()

      if (contact?.tags?.includes("opt_out")) {
        console.log(`[follow-up] 🛑 Recipient ${recipient_id} has opted out. Skipping follow-up.`)
        return NextResponse.json({ skipped: true, reason: "opt_out" }, { status: 200 })
      }

      // 3. Strict Idempotency: Never send more than ONE follow-up per recipient per automation
      if (contact?.tags?.includes(`gate_followup_sent:${automation_id}`)) {
        console.log(`[follow-up] 🛑 Follow-up already delivered to recipient ${recipient_id} for automation ${automation_id}. Skipping duplicate.`)
        return NextResponse.json({ skipped: true, reason: "already_sent" }, { status: 200 })
      }
    }

    // Add branding for free plans
    let finalMessage = message
    if (user_plan === "free") {
      finalMessage += "\n\n— Powered by GiveReply"
    }

    const result = await sendTextDM(access_token, { id: recipient_id }, finalMessage)

    if (!result.ok) {
      console.warn(`[follow-up] Failed to deliver follow-up to ${recipient_id}:`, result.error)
    }

    // If sent successfully, update tags and counters
    if (workspace_id && result.ok) {
      // 1. Tag contact to ensure strict idempotency
      const { data: contact } = await supabaseAdmin
        .from("contacts")
        .select("tags")
        .eq("workspace_id", workspace_id)
        .eq("ig_user_id", recipient_id)
        .maybeSingle()

      const updatedTags = Array.from(new Set([...(contact?.tags || []), `gate_followup_sent:${automation_id}`]))
      await supabaseAdmin
        .from("contacts")
        .update({ tags: updatedTags, last_seen_at: new Date().toISOString() })
        .eq("workspace_id", workspace_id)
        .eq("ig_user_id", recipient_id)

      // 2. Increment workspace monthly DM count
      try {
        const { error: rpcError } = await supabaseAdmin.rpc("increment_dm_count", { workspace_uuid: workspace_id })
        if (rpcError) throw rpcError
      } catch {
        const { data } = await supabaseAdmin.from("workspaces").select("dm_count_month").eq("id", workspace_id).maybeSingle()
        if (data) {
          await supabaseAdmin.from("workspaces").update({ dm_count_month: (data.dm_count_month || 0) + 1 }).eq("id", workspace_id)
        }
      }

      // 3. Increment automation total_sent
      if (automation_id) {
        const { data: auto } = await supabaseAdmin.from("automations").select("total_sent").eq("id", automation_id).maybeSingle()
        if (auto) {
          await supabaseAdmin.from("automations").update({ total_sent: (auto.total_sent || 0) + 1 }).eq("id", automation_id)
        }
      }
    }

    return NextResponse.json({ success: result.ok })
  } catch (error) {
    console.error("[follow-up] Error:", error)
    return NextResponse.json({ error: "Failed" }, { status: 500 })
  }
}

// Verify Upstash QStash signature on every incoming request (instantiated lazily so builds without env vars succeed)
export async function POST(req: Request) {
  return verifySignatureAppRouter(handler)(req)
}
