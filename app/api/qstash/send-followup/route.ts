import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase/admin"
import { sendTextDM } from "@/lib/instagram-api"

export const runtime = 'edge'

export async function POST(req: Request) {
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

      // 3. Strict Idempotency: Never send more than ONE follow-up per recipient per automation in 24h
      const { data: existingFollowUp } = await supabaseAdmin
        .from("message_logs")
        .select("id")
        .eq("workspace_id", workspace_id)
        .eq("automation_id", automation_id)
        .eq("trigger_type", "follow_up")
        .eq("status", "sent")
        .gte("created_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
        .limit(1)

      if (existingFollowUp && existingFollowUp.length > 0) {
        console.log(`[follow-up] 🛑 Follow-up already delivered to recipient ${recipient_id} for automation ${automation_id}. Skipping duplicate.`)
        return NextResponse.json({ skipped: true, reason: "already_sent" }, { status: 200 })
      }
    }

    // Add branding for free plans
    let finalMessage = message
    if (userPlan === "free") {
      finalMessage += "\n\n— Powered by GiveReply"
    }

    const result = await sendTextDM(access_token, { id: recipient_id }, finalMessage)

    // Format error message cleanly if failed
    let errorMessage: string | null = null
    if (result.error) {
      if (result.error?.code === 10 || result.error?.error_subcode === 2534022) {
        errorMessage = "Recipient has not replied in DM yet (Meta 24h messaging window not open)"
      } else if (typeof result.error === "object") {
        errorMessage = result.error.message || JSON.stringify(result.error)
      } else {
        errorMessage = String(result.error)
      }
    }

    // Log the follow-up
    if (workspace_id) {
      await supabaseAdmin.from("message_logs").insert({
        workspace_id,
        automation_id,
        trigger_type: "follow_up",
        trigger_text: "Scheduled follow-up",
        message_sent: finalMessage,
        status: result.ok ? "sent" : "failed",
        sent_at: result.ok ? new Date().toISOString() : null,
        error_message: errorMessage,
      })

      // Update DM count
      if (result.ok) {
        try {
          const { error: rpcError } = await supabaseAdmin.rpc("increment_dm_count", { workspace_uuid: workspace_id })
          if (rpcError) throw rpcError
        } catch {
          // Fallback: direct update
          const { data } = await supabaseAdmin.from("workspaces").select("dm_count_month").eq("id", workspace_id).maybeSingle()
          if (data) {
            await supabaseAdmin.from("workspaces").update({ dm_count_month: (data.dm_count_month || 0) + 1 }).eq("id", workspace_id)
          }
        }
      }
    }

    return NextResponse.json({ success: result.ok })
  } catch (error) {
    console.error("[follow-up] Error:", error)
    return NextResponse.json({ error: "Failed" }, { status: 500 })
  }
}
