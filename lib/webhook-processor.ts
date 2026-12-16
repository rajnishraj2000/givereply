import { supabaseAdmin } from "@/lib/supabase/admin"
import {
  sendTextDM,
  sendCardDM,
  buildFollowGateCard,
  verifyFollowStatus,
  replyToComment,
  fetchProfile,
  refreshInstagramToken,
  isInstagramAuthError,
  sleep,
} from "@/lib/instagram-api"
import { canSendDMNow } from "@/lib/rate-limit"
import { syncUserPlan } from "@/lib/sync-plan"

const TOKEN_REFRESH_WINDOW_MS = 14 * 24 * 60 * 60 * 1000 // Refresh tokens within 14 days of expiry

async function markWorkspaceTokenExpired(workspaceId: string, igUsername?: string | null) {
  console.error(`[processor] ❌ Instagram access token expired/invalid for @${igUsername || workspaceId}. Marking workspace inactive.`)
  await supabaseAdmin
    .from("workspaces")
    .update({ is_active: false, updated_at: new Date().toISOString() })
    .eq("id", workspaceId)
}

async function ensureValidWorkspaceToken(workspace: any): Promise<string> {
  if (!workspace.ig_access_token) {
    await markWorkspaceTokenExpired(workspace.id, workspace.ig_username)
    throw new Error("TOKEN_EXPIRED: Missing Instagram access token — reconnect account in Dashboard > IG Accounts")
  }

  if (workspace.ig_token_expires_at) {
    const expiresAtMs = new Date(workspace.ig_token_expires_at).getTime()
    const remainingMs = expiresAtMs - Date.now()

    if (!Number.isNaN(expiresAtMs) && remainingMs <= 0) {
      await markWorkspaceTokenExpired(workspace.id, workspace.ig_username)
      throw new Error(`TOKEN_EXPIRED: Instagram access token for @${workspace.ig_username || workspace.ig_user_id} expired on ${new Date(expiresAtMs).toISOString()} — reconnect account in Dashboard > IG Accounts`)
    }

    if (!Number.isNaN(expiresAtMs) && remainingMs < TOKEN_REFRESH_WINDOW_MS) {
      console.log(`[processor] 🔄 Proactively refreshing Instagram token for @${workspace.ig_username}...`)
      const refreshed = await refreshInstagramToken(workspace.ig_access_token)
      if (refreshed.ok && refreshed.access_token) {
        const newExpiry = new Date(Date.now() + (refreshed.expires_in || 5184000) * 1000).toISOString()
        await supabaseAdmin
          .from("workspaces")
          .update({
            ig_access_token: refreshed.access_token,
            ig_token_expires_at: newExpiry,
            updated_at: new Date().toISOString(),
          })
          .eq("id", workspace.id)
        workspace.ig_access_token = refreshed.access_token
        workspace.ig_token_expires_at = newExpiry
        console.log(`[processor] ✅ Token refreshed for @${workspace.ig_username}, new expiry: ${newExpiry}`)
      } else if (isInstagramAuthError(refreshed.error)) {
        await markWorkspaceTokenExpired(workspace.id, workspace.ig_username)
        throw new Error(`TOKEN_EXPIRED: Instagram token refresh failed — reconnect account in Dashboard > IG Accounts`)
      } else {
        console.warn(`[processor] ⚠️ Token refresh skipped/failed transiently:`, refreshed.error)
      }
    }
  }

  return workspace.ig_access_token
}

// ============================================================================
// 1. HELPERS & FORMATTING
// ============================================================================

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

// Meta Anti-Spam: Dynamic pool of 18+ varied responses to prevent Instagram duplicate comment bans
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

/** Formats the response message with links and branding */
function formatResponseMessage(auto: any, userPlan: string, prefix?: string): string {
  let message = prefix ? `${prefix}\n\n${auto.response_message}` : auto.response_message
  if (auto.include_link && auto.link_url) {
    message += `\n\n🔗 ${auto.link_url}`
  }
  if (userPlan === "free") {
    message += "\n\n— Powered by GiveReply"
  }
  return message
}

/** Schedules configured follow-up messages via Upstash QStash */
async function scheduleAutomationFollowUps(params: {
  workspaceId: string
  recipientId: string
  automation: any
  accessToken: string
  userPlan: string
}) {
  const { workspaceId, recipientId, automation, accessToken, userPlan } = params
  if (!automation.follow_up_steps || !Array.isArray(automation.follow_up_steps) || automation.follow_up_steps.length === 0) return
  if (!process.env.QSTASH_TOKEN || process.env.QSTASH_TOKEN === "xxx") return

  // Do not schedule automated follow-ups to registered workspace accounts
  const { data: allWorkspaces } = await supabaseAdmin.from("workspaces").select("ig_user_id")
  const workspaceIgUserIds = new Set(allWorkspaces?.map(w => w.ig_user_id).filter(Boolean))
  if (workspaceIgUserIds.has(recipientId)) {
    console.log(`[processor] 🛑 Recipient ${recipientId} is a workspace account. Skipping follow-up schedule.`)
    return
  }

  // Idempotency: Skip scheduling if a follow-up was already sent
  const { data: contact } = await supabaseAdmin
    .from("contacts")
    .select("tags")
    .eq("workspace_id", workspaceId)
    .eq("ig_user_id", recipientId)
    .maybeSingle()

  if (contact?.tags?.includes(`gate_followup_sent:${automation.id}`)) {
    console.log(`[processor] 🛑 Follow-up already sent for automation ${automation.id} to ${recipientId}. Skipping schedule.`)
    return
  }

  try {
    const { Client } = await import("@upstash/qstash")
    const qstash = new Client({ token: process.env.QSTASH_TOKEN })

    for (let idx = 0; idx < automation.follow_up_steps.length; idx++) {
      const step = automation.follow_up_steps[idx]
      if (!step.message || !step.delay_minutes) continue
      await qstash.publishJSON({
        url: `${process.env.NEXT_PUBLIC_APP_URL}/api/qstash/send-followup`,
        body: {
          workspace_id: workspaceId,
          recipient_id: recipientId,
          message: step.message,
          access_token: accessToken,
          automation_id: automation.id,
          user_plan: userPlan,
        },
        delay: step.delay_minutes * 60,
        deduplicationId: `followup_${workspaceId}_${recipientId}_${automation.id}_${idx}`,
      })
    }
  } catch (qErr) {
    console.warn("[processor] Failed to schedule follow-up via QStash:", qErr)
  }
}

/** Anti-Spam: Checks if a warning/retry message was already sent to this recipient within the last 45s */
async function isRecentRetrySent(workspaceId: string, senderId: string): Promise<boolean> {
  const { data: contact } = await supabaseAdmin
    .from("contacts")
    .select("last_seen_at, tags")
    .eq("workspace_id", workspaceId)
    .eq("ig_user_id", senderId)
    .maybeSingle()

  if (!contact?.last_seen_at) return false
  const timeDiff = Date.now() - new Date(contact.last_seen_at).getTime()
  return Boolean(contact.tags?.includes("retry_warned") && timeDiff < 45000)
}

// ============================================================================
// 2. CONTEXT RESOLUTION (Workspace, Plans, Loop Guards)
// ============================================================================

interface WorkspaceContext {
  workspace: any
  userPlan: string
  automations: any[]
  workspaceIgUserIds: Set<string>
  workspaceUsernames: Set<string>
  webhookId: string
}

async function recordAutomationResult(
  workspace: any,
  automation: any,
  result: { ok: boolean; error?: any; isAuthError?: boolean },
  incrementTriggered: boolean
) {
  if (result.ok) {
    await supabaseAdmin
      .from("workspaces")
      .update({ dm_count_month: (workspace.dm_count_month || 0) + 1 })
      .eq("id", workspace.id)

    await supabaseAdmin
      .from("automations")
      .update({
        total_sent: (automation.total_sent || 0) + 1,
        ...(incrementTriggered ? { total_triggered: (automation.total_triggered || 0) + 1 } : {}),
      })
      .eq("id", automation.id)
    return
  }

  await supabaseAdmin
    .from("automations")
    .update({
      total_failed: (automation.total_failed || 0) + 1,
      ...(incrementTriggered ? { total_triggered: (automation.total_triggered || 0) + 1 } : {}),
    })
    .eq("id", automation.id)

  if (result.isAuthError) {
    await markWorkspaceTokenExpired(workspace.id, workspace.ig_username)
    throw new Error(`TOKEN_EXPIRED: ${JSON.stringify(result.error)}`)
  }
  throw new Error(`DM_SEND_FAILED: ${JSON.stringify(result.error)}`)
}

async function resolveWorkspaceContext(webhookId: string): Promise<WorkspaceContext | null> {
  // Find workspace by IG user ID or FB page ID
  const { data: workspace, error: wsError } = await supabaseAdmin
    .from("workspaces")
    .select("*")
    .or(`ig_user_id.eq.${webhookId},fb_page_id.eq.${webhookId}`)
    .maybeSingle()

  if (!workspace) {
    console.log(`[processor] ❌ No workspace found for webhookId: ${webhookId}. Error: ${wsError?.message}`)
    return null
  }

  if (!workspace.is_active) {
    throw new Error(`WORKSPACE_INACTIVE: Workspace @${workspace.ig_username || webhookId} is inactive (token likely expired) — reconnect in Dashboard > IG Accounts`)
  }

  // Validate and proactively refresh Instagram access token before making Graph API calls
  await ensureValidWorkspaceToken(workspace)

  // Query all workspace IG user IDs and usernames to prevent bot loops between connected accounts
  const { data: allWorkspaces } = await supabaseAdmin.from("workspaces").select("ig_user_id, ig_username")
  const workspaceIgUserIds = new Set(allWorkspaces?.map(w => w.ig_user_id).filter(Boolean))
  const workspaceUsernames = new Set(allWorkspaces?.map(w => w.ig_username?.toLowerCase()).filter(Boolean))

  // Get user plan safely (auto-downgrades expired Pro subscriptions)
  const userPlan = await syncUserPlan(workspace.user_id)
  const dmLimit = userPlan === "pro" ? 0 : 1000

  if (dmLimit > 0 && (workspace.dm_count_month || 0) >= dmLimit) {
    console.log(`[processor] ❌ Workspace ${workspace.id} hit DM limit (${workspace.dm_count_month}/${dmLimit})`)
    return null
  }

  // Get active automations
  const { data: automations } = await supabaseAdmin
    .from("automations")
    .select("*")
    .eq("workspace_id", workspace.id)
    .eq("is_active", true)

  if (!automations || automations.length === 0) {
    console.log(`[processor] ❌ No active automations for workspace: ${workspace.id}`)
    return null
  }

  return {
    workspace,
    userPlan,
    automations,
    workspaceIgUserIds,
    workspaceUsernames,
    webhookId,
  }
}

// ============================================================================
// 3. EVENT HANDLER: COMMENTS
// ============================================================================

async function handleCommentChange(change: any, ctx: WorkspaceContext) {
  if (change.field !== "comments" || !change.value?.text) return

  const { workspace, userPlan, automations, workspaceIgUserIds, workspaceUsernames, webhookId } = ctx
  const commentText = change.value.text.toLowerCase().trim()
  const commentId = change.value.id
  const senderId = change.value.from?.id
  const senderUsername = change.value.from?.username || null
  const mediaId = change.value.media?.id

  if (!senderId) return
  if (senderId === webhookId || senderId === workspace.ig_user_id) {
    console.log(`[processor] ❌ Comment is from page owner itself, skipping`)
    return
  }
  if (senderUsername && senderUsername.toLowerCase() === workspace.ig_username?.toLowerCase()) {
    console.log(`[processor] ❌ Comment is from page owner itself (@${senderUsername}), skipping`)
    return
  }

  // Find matching comment automation
  const commentAutomations = automations.filter(a => a.trigger_source === "comment")
  const match = commentAutomations.find(a => {
    if (a.trigger_post_ids && Array.isArray(a.trigger_post_ids) && a.trigger_post_ids.length > 0) {
      if (!mediaId || !a.trigger_post_ids.includes(mediaId)) return false
    }
    if (a.trigger_type === "any") return true
    return a.trigger_keywords && keywordMatches(a.trigger_keywords, commentText)
  })

  if (!match) {
    console.log(`[processor] ❌ No matching automation for comment: "${commentText}"`)
    return
  }

  console.log(`[processor] ✅ Comment match found: "${match.name}"`)

  // Check opt-out and anti-flooding
  const { data: contactRecord } = await supabaseAdmin
    .from("contacts")
    .select("tags, last_seen_at, ig_username, name, total_interactions")
    .eq("workspace_id", workspace.id)
    .eq("ig_user_id", senderId)
    .maybeSingle()

  if (contactRecord?.tags?.includes("opt_out")) {
    console.log(`[processor] 🛑 Sender ${senderId} has opted out (STOP). Skipping comment automation.`)
    return
  }

  if (contactRecord?.last_seen_at && (Date.now() - new Date(contactRecord.last_seen_at).getTime() < 45000)) {
    console.log(`[processor] ⏳ Sender ${senderId} already received a reply within the last 45s. Skipping duplicate flood.`)
    return
  }

  const canSend = await canSendDMNow(workspace.id)
  if (!canSend) {
    console.log(`[processor] ❌ Rate limited for workspace ${workspace.id}`)
    throw new Error("RATE_LIMITED: Please retry later")
  }

  // Organic human-like jitter delay (800ms - 1800ms)
  await sleep(800 + Math.random() * 1000)

  // Public reply to comment
  const publicReply = getVariedPublicReply(senderUsername || undefined)
  const replyResult = await replyToComment(workspace.ig_access_token, commentId, publicReply)
  console.log(`[processor] Public reply: ${replyResult.ok ? '✅ Sent' : '❌ Failed: ' + JSON.stringify(replyResult.error)}`)
  if (!replyResult.ok && replyResult.isAuthError) {
    await markWorkspaceTokenExpired(workspace.id, workspace.ig_username)
    throw new Error(`TOKEN_EXPIRED: ${JSON.stringify(replyResult.error)}`)
  }

  // Follow Gate check
  if (match.require_follow) {
    const followResult = await verifyFollowStatus(senderId, workspace.ig_access_token)
    if (followResult.error === "auth") {
      await markWorkspaceTokenExpired(workspace.id, workspace.ig_username)
      throw new Error("TOKEN_EXPIRED: Instagram follow check failed with auth error")
    }
    if (followResult.follows !== true) {
      console.log(`[processor] 🔒 Sender ${senderId} not confirmed follower. Sending Follow Gate card.`)
      const cardRes = await sendCardDM(
        workspace.ig_access_token,
        { comment_id: commentId },
        buildFollowGateCard({ username: workspace.ig_username || "", ruleId: match.id })
      )

      await recordAutomationResult(workspace, match, cardRes, true)

      // Tag contact with pending follow gate (clean out any old gate_unlocked or retry_warned tags)
      const existingTags = (contactRecord?.tags || []).filter((t: string) => t !== `gate_unlocked:${match.id}` && t !== "retry_warned")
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

      return
    }
  }

  // Send Direct Message
  const message = formatResponseMessage(match, userPlan)
  const result = await sendTextDM(workspace.ig_access_token, { comment_id: commentId }, message)

  await recordAutomationResult(workspace, match, result, true)

  // Upsert contact and mark unlocked
  let isFollower: boolean | null = null
  try {
    const followCheck = await verifyFollowStatus(senderId, workspace.ig_access_token)
    if (typeof followCheck.follows === "boolean") isFollower = followCheck.follows
  } catch { }

  const existingTags = contactRecord?.tags || []
  const newTags = Array.from(new Set([...existingTags.filter((t: string) => t !== "follow_gate_pending"), `gate_unlocked:${match.id}`]))
  await supabaseAdmin.from("contacts").upsert({
    workspace_id: workspace.id,
    ig_user_id: senderId,
    ig_username: senderUsername || contactRecord?.ig_username || null,
    name: senderUsername || contactRecord?.name || null,
    is_follower: isFollower,
    tags: newTags,
    last_seen_at: new Date().toISOString(),
    total_interactions: (contactRecord?.total_interactions || 0) + 1,
  }, { onConflict: "workspace_id,ig_user_id" })

  // Schedule follow-ups
  await scheduleAutomationFollowUps({
    workspaceId: workspace.id,
    recipientId: senderId,
    automation: match,
    accessToken: workspace.ig_access_token,
    userPlan,
  })
}

// ============================================================================
// 4. EVENT HANDLER: POSTBACKS (Mobile Button Clicks)
// ============================================================================

async function handlePostbackEvent(event: any, ctx: WorkspaceContext) {
  const { workspace, userPlan, automations } = ctx
  const senderId = event.sender?.id
  const payload = event.postback?.payload || ""

  if (!payload.startsWith("UNLOCK_CONTENT_")) return

  const automationId = payload.replace("UNLOCK_CONTENT_", "")
  const automation = automations.find(a => a.id === automationId) || automations.find(a => a.require_follow)
  if (!automation) return

  const canSend = await canSendDMNow(workspace.id)
  if (!canSend) {
    console.log(`[processor] ❌ Rate limited for workspace ${workspace.id}`)
    throw new Error("RATE_LIMITED: Please retry later")
  }

  // Tolerant follow check for postback click ("I Followed! ✅")
  // The user clicked the button asserting they followed.
  // Because is_user_follow_business is often delayed or returns null,
  // we treat null/error as assumed following and only block if API definitively returns false.
  let apiConfirmedFollowing = false
  try {
    const followCheck = await verifyFollowStatus(senderId, workspace.ig_access_token)
    apiConfirmedFollowing = followCheck.follows !== false
    console.log(`[processor] Postback follow check for ${senderId}:`, followCheck)
  } catch {
    apiConfirmedFollowing = true
  }

  const { data: currentContact } = await supabaseAdmin
    .from("contacts")
    .select("tags")
    .eq("workspace_id", workspace.id)
    .eq("ig_user_id", senderId)
    .maybeSingle()

  if (apiConfirmedFollowing) {
    // Follower confirmed / trusted: Unlock content
    const existingTags = currentContact?.tags || []
    const newTags = Array.from(new Set([
      ...existingTags.filter((t: string) => t !== "follow_gate_pending" && t !== "retry_warned"),
      `gate_unlocked:${automation.id}`
    ]))
    await supabaseAdmin
      .from("contacts")
      .update({ is_follower: true, tags: newTags, last_seen_at: new Date().toISOString() })
      .eq("workspace_id", workspace.id)
      .eq("ig_user_id", senderId)

    const message = formatResponseMessage(automation, userPlan, "🎉 Thanks for following!")
    const result = await sendTextDM(workspace.ig_access_token, { id: senderId }, message)

    await recordAutomationResult(workspace, automation, result, false)

    await scheduleAutomationFollowUps({
      workspaceId: workspace.id,
      recipientId: senderId,
      automation,
      accessToken: workspace.ig_access_token,
      userPlan,
    })
  } else {
    // API explicitly returned follows === false
    const recentRetry = await isRecentRetrySent(workspace.id, senderId)
    if (!recentRetry) {
      const retryMsg = `🔒 It looks like you're not following @${workspace.ig_username || "us"} yet!\n\nPlease follow @${workspace.ig_username || "us"}, then reply "DONE" (or tap "I Followed! ✅" on mobile) to unlock your link.`
      const result = await sendTextDM(workspace.ig_access_token, { id: senderId }, retryMsg)
      if (result.ok) {
        const existingTags = currentContact?.tags || []
        await supabaseAdmin
          .from("contacts")
          .update({
            tags: Array.from(new Set([...existingTags, "retry_warned"])),
            last_seen_at: new Date().toISOString(),
          })
          .eq("workspace_id", workspace.id)
          .eq("ig_user_id", senderId)
      }
    } else {
      console.log(`[processor] ⏳ Sender ${senderId} already received a retry warning recently. Skipping duplicate.`)
    }
  }
}

// ============================================================================
// 5. EVENT HANDLER: DIRECT MESSAGES (Opt-outs, DM Keywords, Text Unlocks)
// ============================================================================

async function handleDirectMessageEvent(event: any, ctx: WorkspaceContext) {
  const { workspace, userPlan, automations } = ctx
  const senderId = event.sender?.id
  const rawMessageText = event.message?.text?.trim() || ""
  const messageText = rawMessageText.toLowerCase()
  if (!messageText) return

  // Prevent bot-to-bot ping pong loops
  if (
    rawMessageText.startsWith("🎉 Thanks for following") ||
    rawMessageText.startsWith("🔒 It looks like you're not following") ||
    rawMessageText.includes("— Powered by GiveReply") ||
    rawMessageText.startsWith("One quick step") ||
    rawMessageText.startsWith("Before you lose me") ||
    rawMessageText.includes("unlock your link")
  ) {
    console.log(`[processor] 🤖 Ignoring automated bot message from ${senderId} to prevent loops: "${rawMessageText.slice(0, 40)}"`)
    return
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
    return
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
    return
  }

  // Check if sender has opted out
  const { data: dmContact } = await supabaseAdmin
    .from("contacts")
    .select("tags, email, ig_username, is_follower, name, total_interactions")
    .eq("workspace_id", workspace.id)
    .eq("ig_user_id", senderId)
    .maybeSingle()

  if (dmContact?.tags?.includes("opt_out")) {
    console.log(`[processor] 🛑 Sender ${senderId} is opted out, skipping DM.`)
    return
  }

  // DONE / "I followed" keywords: always intercept these for follow-gate unlock
  // regardless of any DM keyword automations that might also match.
  // messageText is already .toLowerCase() so all matches are inherently case-insensitive.
  const DONE_KEYWORDS = [
    "done", "i followed", "followed", "i follow", "follow done",
    "i've followed", "ive followed", "i have followed", "i already followed",
    "already followed", "i did it", "did it", "completed", "i completed",
    "follwed", "folloed", "dne", "yes done", "done!", "done.",
  ]
  const isDoneReply = DONE_KEYWORDS.some(k => {
    const kl = k.toLowerCase()
    return messageText === kl || messageText.startsWith(kl + " ") || messageText.includes(kl)
  })
  const hasPendingGate = dmContact?.tags?.includes("follow_gate_pending")

  // Check matching DM keyword automations (only if NOT a "done" reply)
  const dmAutomations = automations.filter(a => a.trigger_source === "dm")
  const match = (!isDoneReply)
    ? dmAutomations.find(a => {
      if (a.trigger_type === "any") return true
      return a.trigger_keywords && keywordMatches(a.trigger_keywords, messageText)
    })
    : null  // Skip keyword matching — route to follow-gate unlock below

  // If no DM automation matched (or user replied "done"): Check Follow Gate unlock
  if (!match) {
    // If not a done reply AND no pending gate, ignore random DM text
    if (!isDoneReply && !hasPendingGate) {
      console.log(`[processor] Sender ${senderId} sent non-keyword DM "${messageText}", but has no pending follow gate. Ignoring.`)
      return
    }

    const gateTag = dmContact?.tags?.find((t: string) => t.startsWith("gate:"))
    const gatedAutoId = gateTag ? gateTag.replace("gate:", "") : null
    const followGatedAuto = gatedAutoId
      ? automations.find(a => a.id === gatedAutoId)
      : automations.find(a => a.require_follow)

    if (!followGatedAuto) {
      console.log(`[processor] No follow-gated automation found for sender ${senderId}. Ignoring.`)
      return
    }

    console.log(`[processor] Sender ${senderId} sent DM "${messageText}" unlocking follow gate for "${followGatedAuto.name}"...`)

    // Best-effort follow API check (non-blocking on failure)
    let apiConfirmedFollowing = false
    try {
      const followCheck = await verifyFollowStatus(senderId, workspace.ig_access_token)
      // Only block if API explicitly returned false (not null/undefined/error)
      apiConfirmedFollowing = followCheck.follows !== false
      console.log(`[processor] Follow API result for ${senderId}:`, followCheck)
    } catch {
      apiConfirmedFollowing = true // API error → give benefit of the doubt
    }

    if (apiConfirmedFollowing) {
      const canSend = await canSendDMNow(workspace.id)
      if (canSend) {
        const existingTags = dmContact?.tags || []
        const newTags = Array.from(new Set([
          ...existingTags.filter((t: string) => t !== "follow_gate_pending" && t !== "retry_warned"),
          `gate_unlocked:${followGatedAuto.id}`
        ]))
        await supabaseAdmin
          .from("contacts")
          .update({ is_follower: true, tags: newTags, last_seen_at: new Date().toISOString() })
          .eq("workspace_id", workspace.id)
          .eq("ig_user_id", senderId)

        const message = formatResponseMessage(followGatedAuto, userPlan, "🎉 Thanks for following!")
        const result = await sendTextDM(workspace.ig_access_token, { id: senderId }, message)

        await recordAutomationResult(workspace, followGatedAuto, result, false)

        await scheduleAutomationFollowUps({
          workspaceId: workspace.id,
          recipientId: senderId,
          automation: followGatedAuto,
          accessToken: workspace.ig_access_token,
          userPlan,
        })
      }
    } else {
      // API explicitly returned follows=false (rare, only trust this if no error)
      const recentRetry = await isRecentRetrySent(workspace.id, senderId)
      if (!recentRetry) {
        const retryMsg = `🔒 It looks like you're not following @${workspace.ig_username || "us"} yet!\n\nPlease follow @${workspace.ig_username || "us"}, then reply "DONE" to unlock your link.`
        const result = await sendTextDM(workspace.ig_access_token, { id: senderId }, retryMsg)
        if (result.ok) {
          const existingTags = dmContact?.tags || []
          await supabaseAdmin
            .from("contacts")
            .update({
              tags: Array.from(new Set([...existingTags, "retry_warned"])),
              last_seen_at: new Date().toISOString(),
            })
            .eq("workspace_id", workspace.id)
            .eq("ig_user_id", senderId)
        }
      } else {
        console.log(`[processor] ⏳ Sender ${senderId} already received a retry warning in the last 45s. Suppressing duplicate.`)
      }
    }
    return
  }

  // Matching DM automation found: send message
  console.log(`[processor] ✅ DM match found: "${match.name}"`)
  const canSend = await canSendDMNow(workspace.id)
  if (!canSend) {
    console.log(`[processor] ❌ Rate limited for workspace ${workspace.id}`)
    throw new Error("RATE_LIMITED: Please retry later")
  }

  const message = formatResponseMessage(match, userPlan)
  const result = await sendTextDM(workspace.ig_access_token, { id: senderId }, message)

  await recordAutomationResult(workspace, match, result, true)

  // Extract email if message text contains one
  const emailMatch = rawMessageText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)
  const extractedEmail = emailMatch ? emailMatch[0].toLowerCase() : null

  let igUsername = dmContact?.ig_username || null
  if (!igUsername) {
    try {
      const profile = await fetchProfile(workspace.ig_access_token, senderId)
      if (profile?.username) igUsername = profile.username
    } catch { }
  }

  let isFollower = dmContact?.is_follower ?? null
  if (isFollower === null) {
    try {
      const followCheck = await verifyFollowStatus(senderId, workspace.ig_access_token)
      if (typeof followCheck.follows === "boolean") isFollower = followCheck.follows
    } catch { }
  }

  await supabaseAdmin.from("contacts").upsert({
    workspace_id: workspace.id,
    ig_user_id: senderId,
    ig_username: igUsername,
    name: igUsername || dmContact?.name || null,
    email: extractedEmail || dmContact?.email || null,
    is_follower: isFollower,
    last_seen_at: new Date().toISOString(),
    total_interactions: (dmContact?.total_interactions || 0) + 1,
  }, { onConflict: "workspace_id,ig_user_id" })
}

// ============================================================================
// 6. MAIN WEBHOOK DISPATCHER
// ============================================================================

export async function processInstagramWebhook(body: any) {
  if (body.object !== "instagram" && body.object !== "page") {
    console.log(`[processor] Skipping non-instagram object: ${body.object}`)
    return { ok: true }
  }

  console.log(`[processor] Processing ${body.entry?.length || 0} entries for object: ${body.object}`)

  for (const entry of body.entry || []) {
    const ctx = await resolveWorkspaceContext(entry.id)
    if (!ctx) continue

    // 1. Process Comments
    if (entry.changes) {
      for (const change of entry.changes) {
        await handleCommentChange(change, ctx)
      }
    }

    // 2. Process Messaging (Postbacks & Direct Messages)
    if (entry.messaging) {
      for (const event of entry.messaging) {
        if (event.read || event.delivery || event.message?.is_echo) continue
        const senderId = event.sender?.id
        if (!senderId || senderId === ctx.webhookId || senderId === ctx.workspace.ig_user_id) continue

        if (event.postback) {
          await handlePostbackEvent(event, ctx)
        } else if (event.message?.text) {
          await handleDirectMessageEvent(event, ctx)
        }
      }
    }
  }

  return { success: true }
}
