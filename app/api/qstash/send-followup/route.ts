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

    // Add branding for free plans
    let finalMessage = message
    if (user_plan === "free") {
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
