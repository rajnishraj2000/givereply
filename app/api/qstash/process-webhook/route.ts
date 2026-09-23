import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase/admin"
import { sendTextDM, sendCardDM, buildFollowGateCard, verifyFollowStatus, replyToComment } from "@/lib/instagram-api"
import { canSendDMNow } from "@/lib/rate-limit"

export const runtime = 'edge'

function keywordMatches(keywords: string[], text: string): boolean {
  const lower = text.toLowerCase().trim()
  return keywords.some(k => {
    try {
      return new RegExp(`\\b${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(lower)
    } catch {
      return lower.includes(k.toLowerCase())
    }
  })
}

const PUBLIC_REPLIES = ["Check your DMs! 📥", "Sent! 🔥", "Check inbox! ✨"]

export async function POST(req: Request) {
  try {
    const body = await req.json()

    // Log the webhook event
    await supabaseAdmin.from("webhook_events").insert({
      event_type: body.object || "instagram",
      payload: body,
      processed: false,
    })

    if (body.object !== "instagram") return NextResponse.json({ ok: true })

    for (const entry of body.entry || []) {
      const webhookId = entry.id

      // Find workspace by IG user ID or page ID
      const { data: workspace } = await supabaseAdmin
        .from("workspaces")
        .select("*, users!inner(plan)")
        .or(`ig_user_id.eq.${webhookId},fb_page_id.eq.${webhookId}`)
        .eq("is_active", true)
        .single()

      if (!workspace) {
        console.log(`[qstash] No workspace for ID ${webhookId}`)
        continue
      }

      // Check plan DM limits
      const userPlan = (workspace as any).users?.plan || "free"
      const dmLimit = userPlan === "pro" ? 0 : 1000
      if (dmLimit > 0 && workspace.dm_count_month >= dmLimit) {
        console.log(`[qstash] Workspace ${workspace.id} hit DM limit`)
        continue
      }

      // Get active automations for this workspace
      const { data: automations } = await supabaseAdmin
        .from("automations")
        .select("*")
        .eq("workspace_id", workspace.id)
        .eq("is_active", true)

      if (!automations?.length) continue

      // ========== PROCESS COMMENTS ==========
      if (entry.changes) {
        for (const change of entry.changes) {
          if (change.field !== "comments" || !change.value?.text) continue

          const commentText = change.value.text.toLowerCase().trim()
          const commentId = change.value.id
          const senderId = change.value.from?.id

          if (!senderId || senderId === webhookId) continue

          // Find matching automation
          const commentAutomations = automations.filter(a => a.trigger_source === "comment")
          const match = commentAutomations.find(a =>
            a.trigger_keywords && keywordMatches(a.trigger_keywords, commentText)
          )

          if (!match) continue

          console.log(`[qstash] ✅ Comment match: "${match.name}"`)

          // Rate limit check
          const canSend = await canSendDMNow(workspace.id)
          if (!canSend) {
            console.log(`[qstash] Rate limited for workspace ${workspace.id}`)
            continue
          }

          // Public reply
          const publicReply = PUBLIC_REPLIES[Math.floor(Math.random() * PUBLIC_REPLIES.length)]
          await replyToComment(workspace.ig_access_token, commentId, publicReply)

          // Follow gate check (Pro only)
          if (match.require_follow) {
            const followResult = await verifyFollowStatus(senderId, workspace.ig_access_token)
            if (followResult.follows === false) {
              await sendCardDM(
                workspace.ig_access_token,
                { comment_id: commentId },
                buildFollowGateCard({ username: workspace.ig_username || "", ruleId: match.id })
              )
              await logMessage(workspace.id, match.id, senderId, "comment", commentText, "[Follow Gate Sent]", "sent")
              continue
            }
          }

          // Send DM
          let message = match.response_message
          if (match.include_link && match.link_url) {
            message += `\n\n🔗 ${match.link_url}`
          }

          // Add branding for free plans
          if (userPlan === "free") {
            message += "\n\n— Powered by GiveReply"
          }

          const result = await sendTextDM(workspace.ig_access_token, { comment_id: commentId }, message)
          await logMessage(workspace.id, match.id, senderId, "comment", commentText, message, result.ok ? "sent" : "failed")

          // Update DM count
          await supabaseAdmin.from("workspaces").update({ dm_count_month: workspace.dm_count_month + 1 }).eq("id", workspace.id)
          await supabaseAdmin.from("automations").update({ total_sent: (match.total_sent || 0) + 1, total_triggered: (match.total_triggered || 0) + 1 }).eq("id", match.id)

          // Upsert contact
          await supabaseAdmin.from("contacts").upsert({
            workspace_id: workspace.id,
            ig_user_id: senderId,
            last_seen_at: new Date().toISOString(),
            total_interactions: 1,
          }, { onConflict: "workspace_id,ig_user_id" })

          // Schedule follow-up messages (Pro only)
          if (match.follow_up_steps && Array.isArray(match.follow_up_steps) && match.follow_up_steps.length > 0 && process.env.QSTASH_TOKEN) {
            const { Client } = await import("@upstash/qstash")
            const qstash = new Client({ token: process.env.QSTASH_TOKEN })

            for (const step of match.follow_up_steps) {
              if (!step.message || !step.delay_minutes) continue
              await qstash.publishJSON({
                url: `${process.env.NEXT_PUBLIC_APP_URL}/api/qstash/send-followup`,
                body: {
                  workspace_id: workspace.id,
                  recipient_id: senderId,
                  message: step.message,
                  access_token: workspace.ig_access_token,
                  automation_id: match.id,
                  user_plan: userPlan,
                },
                delay: step.delay_minutes * 60, // delay in seconds
              })
            }
          }
        }
      }

      // ========== PROCESS DMs ==========
      if (entry.messaging) {
        for (const event of entry.messaging) {
          if (event.read || event.delivery || event.message?.is_echo) continue
          const senderId = event.sender?.id
          if (!senderId || senderId === webhookId) continue

          const messageText = event.message?.text?.toLowerCase().trim()
          if (!messageText) continue

          // Find matching DM automation
          const dmAutomations = automations.filter(a => a.trigger_source === "dm")
          const match = dmAutomations.find(a =>
            a.trigger_keywords && keywordMatches(a.trigger_keywords, messageText)
          )

          if (!match) continue

          console.log(`[qstash] ✅ DM match: "${match.name}"`)

          const canSend = await canSendDMNow(workspace.id)
          if (!canSend) continue

          let message = match.response_message
          if (match.include_link && match.link_url) message += `\n\n🔗 ${match.link_url}`
          if (userPlan === "free") message += "\n\n— Powered by GiveReply"

          const result = await sendTextDM(workspace.ig_access_token, { id: senderId }, message)
          await logMessage(workspace.id, match.id, senderId, "dm", messageText, message, result.ok ? "sent" : "failed")
          await supabaseAdmin.from("workspaces").update({ dm_count_month: workspace.dm_count_month + 1 }).eq("id", workspace.id)
          await supabaseAdmin.from("automations").update({ total_sent: (match.total_sent || 0) + 1 }).eq("id", match.id)
          await supabaseAdmin.from("contacts").upsert({
            workspace_id: workspace.id, ig_user_id: senderId,
            last_seen_at: new Date().toISOString(), total_interactions: 1,
          }, { onConflict: "workspace_id,ig_user_id" })
        }
      }

      // Mark event as processed
      await supabaseAdmin.from("webhook_events").update({ processed: true }).eq("payload->>object", "instagram")
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[qstash] Process error:", error)
    return NextResponse.json({ error: "Processing failed" }, { status: 500 })
  }
}

async function logMessage(workspaceId: string, automationId: string, contactId: string, triggerType: string, triggerText: string, messageSent: string, status: string) {
  await supabaseAdmin.from("message_logs").insert({
    workspace_id: workspaceId,
    automation_id: automationId,
    trigger_type: triggerType,
    trigger_text: triggerText,
    message_sent: messageSent,
    status,
    sent_at: status === "sent" ? new Date().toISOString() : null,
  })
}
