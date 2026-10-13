import { supabaseAdmin } from "@/lib/supabase/admin"
import { sendTextDM, sendCardDM, buildFollowGateCard, verifyFollowStatus, replyToComment, fetchProfile, sleep } from "@/lib/instagram-api"
import { canSendDMNow } from "@/lib/rate-limit"
import { syncUserPlan } from "@/lib/sync-plan"

function keywordMatches(keywords: string[], text: string): boolean {
  const lower = text.toLowerCase().trim()
  return keywords.some(k => {
    try {
      return new RegExp(`\\b${k.replace(/[.*+?^${}()|[\\]\\]/g, "\\$&")}\\b`, "i").test(lower)
    } catch {
      return lower.includes(k.toLowerCase())
    }
  })
}

// Meta Anti-Spam: Dynamic pool of 20+ varied responses to prevent Instagram duplicate comment bans
const PUBLIC_REPLY_TEMPLATES = [
  "Check your DMs! 📥",
  "Sent! Check your inbox ✨",
  "Sent to your DMs! 🔥",
  "Just sent you a DM! 📩",
  "All details sent to your inbox! 🚀",
  "Check your inbox! ✨",
  "Sent! Hope this helps 🙌",
  "Just dropped the link in your DMs! 📥",
  "Sent your way! Check your requests or inbox 💬",
  "Check your messages! 📨",
  "Details are in your DMs! 🔥",
  "Sent! Let me know if you got it ✨",
  "Sent over to your inbox! 🚀",
  "Just sent! Check your DMs 📥",
  "Sent! 💐",
  "Check your direct messages! 📩",
  "Sent to your inbox! Have a great day ✨",
  "Just sent the link! Check DMs 🚀",
]

function getVariedPublicReply(username?: string): string {
  const template = PUBLIC_REPLY_TEMPLATES[Math.floor(Math.random() * PUBLIC_REPLY_TEMPLATES.length)]
  if (username && Math.random() > 0.4) {
    const prefixes = [`@${username} `, `Hey @${username}! `, `Hi @${username}, `]
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)]
    return `${prefix}${template.charAt(0).toLowerCase()}${template.slice(1)}`
  }
  return template
}

export async function processInstagramWebhook(body: any) {
  if (body.object !== "instagram" && body.object !== "page") {
    console.log(`[processor] Skipping non-instagram object: ${body.object}`)
    return { ok: true }
  }

  console.log(`[processor] Processing ${body.entry?.length || 0} entries for object: ${body.object}`)

  for (const entry of body.entry || []) {
    const webhookId = entry.id
    console.log(`[processor] Processing entry. webhookId: ${webhookId}`)

    // Find workspace by IG user ID or page ID
    const { data: workspace, error: wsError } = await supabaseAdmin
      .from("workspaces")
      .select("*")
      .or(`ig_user_id.eq.${webhookId},fb_page_id.eq.${webhookId}`)
      .eq("is_active", true)
      .maybeSingle()

    if (!workspace) {
      // Also try without the is_active filter to see if workspace exists but is inactive
      const { data: inactiveWs } = await supabaseAdmin
        .from("workspaces")
        .select("id, ig_user_id, ig_username, is_active")
        .or(`ig_user_id.eq.${webhookId},fb_page_id.eq.${webhookId}`)
        .maybeSingle()
      console.log(`[processor] ❌ No active workspace for webhookId: ${webhookId}. Error: ${wsError?.message}. Inactive match: ${JSON.stringify(inactiveWs)}`)
      
      // Also list all workspaces for debugging
      const { data: allWs } = await supabaseAdmin
        .from("workspaces")
        .select("id, ig_user_id, ig_username, fb_page_id, is_active")
        .limit(10)
      console.log(`[processor] All workspaces in DB:`, JSON.stringify(allWs))
      continue
    }

    console.log(`[processor] ✅ Found workspace: ${workspace.id} (@${workspace.ig_username}) ig_user_id: ${workspace.ig_user_id}`)

    // Query all workspace IG user IDs and usernames to prevent bot loops between connected accounts
    const { data: allWorkspaces } = await supabaseAdmin.from("workspaces").select("ig_user_id, ig_username")
    const workspaceIgUserIds = new Set(allWorkspaces?.map(w => w.ig_user_id).filter(Boolean))
    const workspaceUsernames = new Set(allWorkspaces?.map(w => w.ig_username?.toLowerCase()).filter(Boolean))

    // Get user plan safely (auto-downgrades expired Pro subscriptions)
    const userPlan = await syncUserPlan(workspace.user_id)
    const dmLimit = userPlan === "pro" ? 0 : 1000
    console.log(`[processor] User plan: ${userPlan}, DM count: ${workspace.dm_count_month || 0}/${dmLimit || '∞'}`)
    
    if (dmLimit > 0 && (workspace.dm_count_month || 0) >= dmLimit) {
      console.log(`[processor] ❌ Workspace ${workspace.id} hit DM limit (${workspace.dm_count_month}/${dmLimit})`)
      continue
    }

    // Get active automations for this workspace
    const { data: automations, error: autoError } = await supabaseAdmin
      .from("automations")
      .select("*")
      .eq("workspace_id", workspace.id)
      .eq("is_active", true)

    if (!automations || automations.length === 0) {
      console.log(`[processor] ❌ No active automations for workspace: ${workspace.id}. Error: ${autoError?.message}`)
      // Check if there are inactive automations
      const { data: allAutos } = await supabaseAdmin
        .from("automations")
        .select("id, name, is_active, trigger_source, trigger_type")
        .eq("workspace_id", workspace.id)
      console.log(`[processor] All automations for workspace:`, JSON.stringify(allAutos))
      continue
    }

    console.log(`[processor] Found ${automations.length} active automation(s):`, automations.map(a => `"${a.name}" (${a.trigger_source}/${a.trigger_type})`).join(", "))

    // ========== PROCESS COMMENTS ==========
    if (entry.changes) {
      console.log(`[processor] Processing ${entry.changes.length} change(s)`)
      for (const change of entry.changes) {
        console.log(`[processor] Change field: ${change.field}, has text: ${!!change.value?.text}`)
        if (change.field !== "comments" || !change.value?.text) continue

        const commentText = change.value.text.toLowerCase().trim()
        const commentId = change.value.id
        const senderId = change.value.from?.id
        const senderUsername = change.value.from?.username || null
        const mediaId = change.value.media?.id

        console.log(`[processor] Comment: "${commentText}" | commentId: ${commentId} | senderId: ${senderId} | mediaId: ${mediaId} | webhookId: ${webhookId}`)

        if (!senderId) {
          console.log(`[processor] ❌ No senderId in comment, skipping`)
          continue
        }
        if (senderId === webhookId || workspaceIgUserIds.has(senderId)) {
          console.log(`[processor] ❌ Comment is from page owner or registered workspace account, skipping`)
          continue
        }
        if (senderUsername && workspaceUsernames.has(senderUsername.toLowerCase())) {
          console.log(`[processor] ❌ Comment is from registered workspace username (@${senderUsername}), skipping`)
          continue
        }

        // Find matching automation
        const commentAutomations = automations.filter(a => a.trigger_source === "comment")
        console.log(`[processor] ${commentAutomations.length} comment automation(s) to check`)
        
        const match = commentAutomations.find(a => {
          // If automation is restricted to specific posts, check media ID
          if (a.trigger_post_ids && Array.isArray(a.trigger_post_ids) && a.trigger_post_ids.length > 0) {
            if (!mediaId || !a.trigger_post_ids.includes(mediaId)) {
              console.log(`[processor]   "${a.name}": ❌ Post ID mismatch. Automation expects: [${a.trigger_post_ids.join(",")}], got: ${mediaId}`)
              return false
            }
            console.log(`[processor]   "${a.name}": ✅ Post ID match: ${mediaId}`)
          }

          // If trigger_type is "any", matches ANY comment!
          if (a.trigger_type === "any") {
            console.log(`[processor]   "${a.name}": ✅ trigger_type=any, matches all comments`)
            return true
          }

          const kwMatch = a.trigger_keywords && keywordMatches(a.trigger_keywords, commentText)
          console.log(`[processor]   "${a.name}": keyword match: ${kwMatch} (keywords: [${(a.trigger_keywords || []).join(",")}])`)
          return kwMatch
        })

        if (!match) {
          console.log(`[processor] ❌ No matching automation for comment: "${commentText}"`)
          continue
        }

        console.log(`[processor] ✅ Comment match found: "${match.name}" for comment: "${commentText}"`)


        // Meta Compliance: Check if sender previously opted out
        const { data: contactRecord } = await supabaseAdmin
          .from("contacts")
          .select("tags, last_seen_at")
          .eq("workspace_id", workspace.id)
          .eq("ig_user_id", senderId)
          .maybeSingle()

        if (contactRecord?.tags?.includes("opt_out")) {
          console.log(`[processor] 🛑 Sender ${senderId} has opted out (STOP). Skipping comment automation.`)
          continue
        }

        // Anti-Flooding: Avoid spamming the same user if they commented multiple times in under 45 seconds
        if (contactRecord?.last_seen_at && (Date.now() - new Date(contactRecord.last_seen_at).getTime() < 45000)) {
          console.log(`[processor] ⏳ Sender ${senderId} already received a reply within the last 45s. Skipping duplicate flood.`)
          continue
        }

        // Rate limit check
        const canSend = await canSendDMNow(workspace.id)
        if (!canSend) {
          console.log(`[processor] ❌ Rate limited for workspace ${workspace.id}`)
          throw new Error("RATE_LIMITED: Please retry later")
        }
        console.log(`[processor] ✅ Rate limit OK`)

        // Organic human-like jitter delay (800ms - 1800ms)
        await sleep(800 + Math.random() * 1000)

        // Public reply to comment (dynamically varied to prevent repetitive comment spam bans)
        const publicReply = getVariedPublicReply(senderUsername || undefined)
        console.log(`[processor] Sending public reply to comment ${commentId}: "${publicReply}"`)
        const replyResult = await replyToComment(workspace.ig_access_token, commentId, publicReply)
        console.log(`[processor] Public reply result: ${replyResult.ok ? '✅ Sent' : '❌ Failed: ' + JSON.stringify(replyResult.error)}`)

        // Follow gate check
        if (match.require_follow) {
          console.log(`[processor] Checking follow gate for sender ${senderId}`)
          const followResult = await verifyFollowStatus(senderId, workspace.ig_access_token)
          console.log(`[processor] Follow status: ${JSON.stringify(followResult)}`)
          
          // If not confirmed follower (either false or unverified consent)
          if (followResult.follows !== true) {
            console.log(`[processor] 🔒 Sender ${senderId} not confirmed follower (status: ${followResult.follows}). Sending Follow Gate card.`)
            const cardRes = await sendCardDM(
              workspace.ig_access_token,
              { comment_id: commentId },
              buildFollowGateCard({ username: workspace.ig_username || "", ruleId: match.id })
            )
            console.log(`[processor] Follow gate card result:`, cardRes)
            await logMessage(workspace.id, match.id, senderId, "comment", commentText, "[Follow Gate Sent]", cardRes.ok ? "sent" : "failed")

            // Mark contact with pending follow gate for this automation
            const existingTags = contactRecord?.tags || []
            const newTags = Array.from(new Set([...existingTags, "follow_gate_pending", `gate:${match.id}`]))
            await supabaseAdmin.from("contacts").upsert({
              workspace_id: workspace.id,
              ig_user_id: senderId,
              ig_username: senderUsername || contactRecord?.ig_username || null,
              name: senderUsername || contactRecord?.name || null,
              tags: newTags,
              last_seen_at: new Date().toISOString(),
              total_interactions: (contactRecord?.total_interactions || 0) + 1,
            }, { onConflict: "workspace_id,ig_user_id" })

            continue
          }
        }

        // Prepare message content
        let message = match.response_message
        if (match.include_link && match.link_url) {
          message += `\n\n🔗 ${match.link_url}`
        }
        if (userPlan === "free") {
          message += "\n\n— Powered by GiveReply"
        }

        // Send direct message
        console.log(`[processor] 📤 Sending DM via comment_id: ${commentId}. Message: "${message.slice(0, 80)}..."`)
        const result = await sendTextDM(workspace.ig_access_token, { comment_id: commentId }, message)
        console.log(`[processor] DM send result: ${result.ok ? '✅ Sent (id: ' + result.id + ')' : '❌ Failed: ' + JSON.stringify(result.error)}`)
        const errorDetail = result.ok ? undefined : (typeof result.error === "object" ? JSON.stringify(result.error) : String(result.error))
        await logMessage(workspace.id, match.id, senderId, "comment", commentText, message, result.ok ? "sent" : "failed", errorDetail)

        // Update stats
        await supabaseAdmin
          .from("workspaces")
          .update({ dm_count_month: (workspace.dm_count_month || 0) + 1 })
          .eq("id", workspace.id)

        await supabaseAdmin
          .from("automations")
          .update({
            total_sent: (match.total_sent || 0) + 1,
            total_triggered: (match.total_triggered || 0) + 1,
          })
          .eq("id", match.id)

        // Check follower status
        let isFollower: boolean | null = null
        try {
          const followCheck = await verifyFollowStatus(senderId, workspace.ig_access_token)
          if (typeof followCheck.follows === "boolean") isFollower = followCheck.follows
        } catch {}

        // Fetch existing contact to increment interactions
        const { data: existingContact } = await supabaseAdmin
          .from("contacts")
          .select("id, total_interactions, ig_username, is_follower, tags")
          .eq("workspace_id", workspace.id)
          .eq("ig_user_id", senderId)
          .maybeSingle()

        // Upsert contact
        const existingTags = existingContact?.tags || contactRecord?.tags || []
        const newTags = Array.from(new Set([...existingTags.filter((t: string) => t !== "follow_gate_pending"), `gate_unlocked:${match.id}`]))
        await supabaseAdmin.from("contacts").upsert({
          workspace_id: workspace.id,
          ig_user_id: senderId,
          ig_username: senderUsername || existingContact?.ig_username || null,
          name: senderUsername || existingContact?.ig_username || null,
          is_follower: isFollower !== null ? isFollower : (existingContact?.is_follower ?? null),
          tags: newTags,
          last_seen_at: new Date().toISOString(),
          total_interactions: (existingContact?.total_interactions || 0) + 1,
        }, { onConflict: "workspace_id,ig_user_id" })

        // Schedule follow-ups if configured
        if (match.follow_up_steps && Array.isArray(match.follow_up_steps) && match.follow_up_steps.length > 0 && process.env.QSTASH_TOKEN && process.env.QSTASH_TOKEN !== "xxx") {
          try {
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
                delay: step.delay_minutes * 60,
              })
            }
          } catch (qErr) {
            console.warn("[processor] Failed to schedule follow-up via QStash:", qErr)
          }
        }
      }
    }

    // ========== PROCESS DMs ==========
    if (entry.messaging) {
      for (const event of entry.messaging) {
        if (event.read || event.delivery || event.message?.is_echo) continue
        const senderId = event.sender?.id
        if (!senderId || senderId === webhookId || workspaceIgUserIds.has(senderId)) continue

        // Handle POSTBACK (e.g. Follow Gate "I Followed! ✅")
        if (event.postback) {
          const payload = event.postback.payload || ""
          console.log(`[processor] 📥 Received postback from ${senderId}: "${payload}"`)

          if (payload.startsWith("UNLOCK_CONTENT_")) {
            const automationId = payload.replace("UNLOCK_CONTENT_", "")
            const automation = automations.find(a => a.id === automationId)

            if (automation) {
              const canSend = await canSendDMNow(workspace.id)
              if (!canSend) {
                console.log(`[processor] ❌ Rate limited for workspace ${workspace.id}`)
                throw new Error("RATE_LIMITED: Please retry later")
              }

              // User interacted with the button in DM, so user consent is now granted! Verify follow status
              const followCheck = await verifyFollowStatus(senderId, workspace.ig_access_token)
              console.log(`[processor] Postback follow check for ${senderId}:`, followCheck)

              if (followCheck.follows === true) {
                // Update contact follower status and mark gate unlocked
                const { data: currentContact } = await supabaseAdmin
                  .from("contacts")
                  .select("tags")
                  .eq("workspace_id", workspace.id)
                  .eq("ig_user_id", senderId)
                  .maybeSingle()
                const existingTags = currentContact?.tags || []
                const newTags = Array.from(new Set([...existingTags.filter(t => t !== "follow_gate_pending"), `gate_unlocked:${automation.id}`]))
                await supabaseAdmin
                  .from("contacts")
                  .update({ is_follower: true, tags: newTags, last_seen_at: new Date().toISOString() })
                  .eq("workspace_id", workspace.id)
                  .eq("ig_user_id", senderId)

                let message = `🎉 Thanks for following!\n\n${automation.response_message}`
                if (automation.include_link && automation.link_url) message += `\n\n🔗 ${automation.link_url}`
                if (userPlan === "free") message += "\n\n— Powered by GiveReply"

                const result = await sendTextDM(workspace.ig_access_token, { id: senderId }, message)
                await logMessage(workspace.id, automation.id, senderId, "postback_unlock", "I Followed! ✅", message, result.ok ? "sent" : "failed")

                // Schedule follow-ups now that user has interacted and 24h window is open
                if (result.ok && automation.follow_up_steps && Array.isArray(automation.follow_up_steps) && automation.follow_up_steps.length > 0 && process.env.QSTASH_TOKEN && process.env.QSTASH_TOKEN !== "xxx") {
                  try {
                    const { Client } = await import("@upstash/qstash")
                    const qstash = new Client({ token: process.env.QSTASH_TOKEN })
                    for (const step of automation.follow_up_steps) {
                      if (!step.message || !step.delay_minutes) continue
                      await qstash.publishJSON({
                        url: `${process.env.NEXT_PUBLIC_APP_URL}/api/qstash/send-followup`,
                        body: {
                          workspace_id: workspace.id,
                          recipient_id: senderId,
                          message: step.message,
                          access_token: workspace.ig_access_token,
                          automation_id: automation.id,
                          user_plan: userPlan,
                        },
                        delay: step.delay_minutes * 60,
                      })
                    }
                  } catch (qErr) {
                    console.warn("[processor] Failed to schedule follow-up via QStash on postback unlock:", qErr)
                  }
                }
              } else {
                // Cooldown: Avoid duplicate failure warnings within 45 seconds
                const { data: recentRetry } = await supabaseAdmin
                  .from("message_logs")
                  .select("id")
                  .eq("workspace_id", workspace.id)
                  .eq("automation_id", automation.id)
                  .in("trigger_type", ["postback_failed", "dm_reply_not_following"])
                  .gte("created_at", new Date(Date.now() - 45000).toISOString())
                  .limit(1)

                if (!recentRetry || recentRetry.length === 0) {
                  const retryMsg = `🔒 It looks like you're not following @${workspace.ig_username || "us"} yet!\n\nPlease follow @${workspace.ig_username || "us"}, then reply "DONE" (or tap "I Followed! ✅" on mobile) to unlock your link.`
                  const result = await sendTextDM(workspace.ig_access_token, { id: senderId }, retryMsg)
                  await logMessage(workspace.id, automation.id, senderId, "postback_failed", "I Followed! ✅", retryMsg, result.ok ? "sent" : "failed")
                } else {
                  console.log(`[processor] ⏳ Sender ${senderId} already received a retry warning recently. Skipping duplicate.`)
                }
              }
            }
          }
          continue
        }

        const rawMessageText = event.message?.text?.trim() || ""
        const messageText = rawMessageText.toLowerCase()
        if (!messageText) continue

        // Prevent bot-to-bot ping pong loops (e.g. if two workspaces message each other or automated replies)
        if (
          rawMessageText.startsWith("🎉 Thanks for following") ||
          rawMessageText.startsWith("🔒 It looks like you're not following") ||
          rawMessageText.includes("— Powered by GiveReply") ||
          rawMessageText.startsWith("One quick step") ||
          rawMessageText.startsWith("Before you lose me") ||
          rawMessageText.includes("unlock your link")
        ) {
          console.log(`[processor] 🤖 Ignoring automated bot message from ${senderId} to prevent loops: "${rawMessageText.slice(0, 40)}"`)
          continue
        }

        // Meta Compliance: Honor STOP / UNSUBSCRIBE / CANCEL / QUIT
        if (["stop", "unsubscribe", "cancel", "quit", "optout"].includes(messageText)) {
          console.log(`[processor] 🛑 Sender ${senderId} requested opt-out ("${messageText}")`)
          await supabaseAdmin
            .from("contacts")
            .update({ tags: ["opt_out"], last_seen_at: new Date().toISOString() })
            .eq("workspace_id", workspace.id)
            .eq("ig_user_id", senderId)

          const stopMsg = "You have been unsubscribed from automated messages. You will not receive further automated replies. Reply START anytime to re-enable."
          await sendTextDM(workspace.ig_access_token, { id: senderId }, stopMsg)
          await logMessage(workspace.id, "", senderId, "opt_out", rawMessageText, stopMsg, "sent")
          continue
        }

        // Meta Compliance: Allow resubscribe on START
        if (["start", "subscribe", "restart"].includes(messageText)) {
          console.log(`[processor] ✅ Sender ${senderId} resubscribed ("${messageText}")`)
          await supabaseAdmin
            .from("contacts")
            .update({ tags: [], last_seen_at: new Date().toISOString() })
            .eq("workspace_id", workspace.id)
            .eq("ig_user_id", senderId)

          const startMsg = "Welcome back! You have re-subscribed to automated messages."
          await sendTextDM(workspace.ig_access_token, { id: senderId }, startMsg)
          await logMessage(workspace.id, "", senderId, "opt_in", rawMessageText, startMsg, "sent")
          continue
        }

        // Check if sender has opted out
        const { data: dmContact } = await supabaseAdmin
          .from("contacts")
          .select("tags")
          .eq("workspace_id", workspace.id)
          .eq("ig_user_id", senderId)
          .maybeSingle()

        if (dmContact?.tags?.includes("opt_out")) {
          console.log(`[processor] 🛑 Sender ${senderId} is opted out, skipping DM.`)
          continue
        }

        // Find matching DM automation
        const dmAutomations = automations.filter(a => a.trigger_source === "dm")
        const match = dmAutomations.find(a => {
          if (a.trigger_type === "any") return true
          return a.trigger_keywords && keywordMatches(a.trigger_keywords, messageText)
        })

        if (!match) {
          // Check if user has a pending follow gate that needs unlocking
          const hasPendingGate = dmContact?.tags?.includes("follow_gate_pending")
          if (!hasPendingGate) {
            console.log(`[processor] Sender ${senderId} sent non-keyword DM "${messageText}", but has no pending follow gate. Ignoring.`)
            continue
          }

          // Identify which automation is pending
          const gateTag = dmContact?.tags?.find(t => t.startsWith("gate:"))
          const gatedAutoId = gateTag ? gateTag.replace("gate:", "") : null
          const followGatedAuto = gatedAutoId
            ? automations.find(a => a.id === gatedAutoId)
            : automations.find(a => a.require_follow)

          if (!followGatedAuto) {
            console.log(`[processor] No matching follow-gated automation found for pending contact ${senderId}. Skipping.`)
            continue
          }

          // If user already unlocked this automation, do NOT re-send
          if (dmContact?.tags?.includes(`gate_unlocked:${followGatedAuto.id}`)) {
            console.log(`[processor] Sender ${senderId} already unlocked automation ${followGatedAuto.id}. Skipping duplicate send.`)
            continue
          }

          console.log(`[processor] Sender ${senderId} sent DM "${messageText}" with pending gate for "${followGatedAuto.name}", checking follow status...`)
          const followCheck = await verifyFollowStatus(senderId, workspace.ig_access_token)
          console.log(`[processor] Text reply follow check:`, followCheck)

          if (followCheck.follows === true) {
            const canSend = await canSendDMNow(workspace.id)
            if (canSend) {
              const existingTags = dmContact?.tags || []
              const newTags = Array.from(new Set([...existingTags.filter(t => t !== "follow_gate_pending"), `gate_unlocked:${followGatedAuto.id}`]))
              await supabaseAdmin
                .from("contacts")
                .update({ is_follower: true, tags: newTags, last_seen_at: new Date().toISOString() })
                .eq("workspace_id", workspace.id)
                .eq("ig_user_id", senderId)

              let message = `🎉 Thanks for following!\n\n${followGatedAuto.response_message}`
              if (followGatedAuto.include_link && followGatedAuto.link_url) message += `\n\n🔗 ${followGatedAuto.link_url}`
              if (userPlan === "free") message += "\n\n— Powered by GiveReply"

              const result = await sendTextDM(workspace.ig_access_token, { id: senderId }, message)
              await logMessage(workspace.id, followGatedAuto.id, senderId, "dm_reply_unlock", messageText, message, result.ok ? "sent" : "failed")

              if (result.ok && followGatedAuto.follow_up_steps && Array.isArray(followGatedAuto.follow_up_steps) && followGatedAuto.follow_up_steps.length > 0 && process.env.QSTASH_TOKEN && process.env.QSTASH_TOKEN !== "xxx") {
                try {
                  const { Client } = await import("@upstash/qstash")
                  const qstash = new Client({ token: process.env.QSTASH_TOKEN })
                  for (const step of followGatedAuto.follow_up_steps) {
                    if (!step.message || !step.delay_minutes) continue
                    await qstash.publishJSON({
                      url: `${process.env.NEXT_PUBLIC_APP_URL}/api/qstash/send-followup`,
                      body: {
                        workspace_id: workspace.id,
                        recipient_id: senderId,
                        message: step.message,
                        access_token: workspace.ig_access_token,
                        automation_id: followGatedAuto.id,
                        user_plan: userPlan,
                      },
                      delay: step.delay_minutes * 60,
                    })
                  }
                } catch (qErr) {
                  console.warn("[processor] Failed to schedule follow-up via QStash on DM reply unlock:", qErr)
                }
              }
              continue
            }
          } else {
            // Anti-Spam Cooldown: Do not send retry messages if one was already sent in the last 45 seconds!
            const { data: recentRetry } = await supabaseAdmin
              .from("message_logs")
              .select("id")
              .eq("workspace_id", workspace.id)
              .eq("automation_id", followGatedAuto.id)
              .in("trigger_type", ["dm_reply_not_following", "postback_failed"])
              .gte("created_at", new Date(Date.now() - 45000).toISOString())
              .limit(1)

            if (!recentRetry || recentRetry.length === 0) {
              const retryMsg = `🔒 It looks like you're not following @${workspace.ig_username || "us"} yet!\n\nPlease follow @${workspace.ig_username || "us"}, then reply "DONE" (or tap "I Followed! ✅" on mobile) to unlock your link.`
              const result = await sendTextDM(workspace.ig_access_token, { id: senderId }, retryMsg)
              await logMessage(workspace.id, followGatedAuto.id, senderId, "dm_reply_not_following", messageText, retryMsg, result.ok ? "sent" : "failed")
            } else {
              console.log(`[processor] ⏳ Sender ${senderId} already received a retry warning in the last 45s. Suppressing duplicate.`)
            }
            continue
          }
          continue
        }

        console.log(`[processor] ✅ DM match found: "${match.name}"`)

        const canSend = await canSendDMNow(workspace.id)
        if (!canSend) {
          console.log(`[processor] ❌ Rate limited for workspace ${workspace.id}`)
          throw new Error("RATE_LIMITED: Please retry later")
        }

        let message = match.response_message
        if (match.include_link && match.link_url) message += `\n\n🔗 ${match.link_url}`
        if (userPlan === "free") message += "\n\n— Powered by GiveReply"

        const result = await sendTextDM(workspace.ig_access_token, { id: senderId }, message)
        await logMessage(workspace.id, match.id, senderId, "dm", messageText, message, result.ok ? "sent" : "failed")

        await supabaseAdmin
          .from("workspaces")
          .update({ dm_count_month: (workspace.dm_count_month || 0) + 1 })
          .eq("id", workspace.id)

        await supabaseAdmin
          .from("automations")
          .update({ total_sent: (match.total_sent || 0) + 1 })
          .eq("id", match.id)

        // Extract email if message text contains one
        const rawText = event.message?.text || ""
        const emailMatch = rawText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)
        const extractedEmail = emailMatch ? emailMatch[0].toLowerCase() : null

        // Fetch existing contact
        const { data: existingContact } = await supabaseAdmin
          .from("contacts")
          .select("id, total_interactions, ig_username, is_follower, email, name")
          .eq("workspace_id", workspace.id)
          .eq("ig_user_id", senderId)
          .maybeSingle()

        let igUsername = existingContact?.ig_username || null
        if (!igUsername) {
          try {
            const profile = await fetchProfile(workspace.ig_access_token, senderId)
            if (profile?.username) igUsername = profile.username
          } catch {}
        }

        let isFollower = existingContact?.is_follower ?? null
        if (isFollower === null) {
          try {
            const followCheck = await verifyFollowStatus(senderId, workspace.ig_access_token)
            if (typeof followCheck.follows === "boolean") isFollower = followCheck.follows
          } catch {}
        }

        await supabaseAdmin.from("contacts").upsert({
          workspace_id: workspace.id,
          ig_user_id: senderId,
          ig_username: igUsername,
          name: igUsername || existingContact?.name || null,
          email: extractedEmail || existingContact?.email || null,
          is_follower: isFollower,
          last_seen_at: new Date().toISOString(),
          total_interactions: (existingContact?.total_interactions || 0) + 1,
        }, { onConflict: "workspace_id,ig_user_id" })
      }
    }
  }

  return { success: true }
}

async function logMessage(
  workspaceId: string,
  automationId: string,
  contactId: string,
  triggerType: string,
  triggerText: string,
  messageSent: string,
  status: string,
  errorMessage?: string
) {
  try {
    await supabaseAdmin.from("message_logs").insert({
      workspace_id: workspaceId,
      automation_id: automationId,
      trigger_type: triggerType,
      trigger_text: triggerText,
      message_sent: messageSent,
      status,
      error_message: errorMessage || null,
      sent_at: status === "sent" ? new Date().toISOString() : null,
    })
  } catch (err) {
    console.error("[processor] Failed to log message:", err)
  }
}
