const GRAPH = "https://graph.instagram.com/v24.0"

export interface IGButton {
  type: "web_url" | "postback"
  title: string
  url?: string
  payload?: string
}

export interface IGCard {
  title: string
  subtitle?: string
  image_url?: string
  buttons: IGButton[]
}

export interface SendResult {
  ok: boolean
  id?: string
  error?: any
  isAuthError?: boolean
}

export function isInstagramAuthError(err: any): boolean {
  if (!err) return false
  if (typeof err === "object") {
    if (err.code === 190 || err.error_subcode === 463 || err.error_subcode === 467) return true
    if (err.type === "OAuthException") return true
    const msg = String(err.message || "").toLowerCase()
    if (msg.includes("access token") || msg.includes("session has expired")) return true
  }
  const str = String(err).toLowerCase()
  return str.includes("http 401") || str.includes("session has expired") || str.includes("oauthexception")
}

export async function refreshInstagramToken(token: string): Promise<{
  ok: boolean
  access_token?: string
  expires_in?: number
  error?: any
}> {
  try {
    const res = await fetch(
      `https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`,
      { signal: AbortSignal.timeout(10000) }
    )
    const json = await res.json()
    if (!res.ok || json.error || !json.access_token) {
      return { ok: false, error: json.error || `HTTP ${res.status}` }
    }
    return {
      ok: true,
      access_token: json.access_token,
      expires_in: json.expires_in || 5184000,
    }
  } catch (e) {
    return { ok: false, error: e }
  }
}

async function post(path: string, token: string, body: any): Promise<SendResult> {
  try {
    const res = await fetch(`${GRAPH}/${path}?access_token=${encodeURIComponent(token)}`, {
      method: "POST",
      signal: AbortSignal.timeout(15000),
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
    const json = await res.json()
    if (!res.ok || json.error) {
      const err = json.error || `HTTP ${res.status}`
      console.error(`[ig-api] ${path} failed:`, JSON.stringify(err))
      return { ok: false, error: err, isAuthError: isInstagramAuthError(err) }
    }
    return { ok: true, id: json.id || json.message_id }
  } catch (e) {
    console.error(`[ig-api] ${path} network error:`, e)
    return { ok: false, error: e }
  }
}

export function buildFollowGateCard(params: {
  username: string
  ruleId: string
  title?: string
  subtitle?: string
}): IGCard {
  return {
    title: params.title ?? "One quick step 🔒",
    subtitle: params.subtitle ?? `Follow @${params.username}, then reply "DONE" or tap "I Followed!" ✨`,
    buttons: [
      { type: "web_url", url: `https://instagram.com/${params.username}`, title: "Follow" },
      { type: "postback", title: "I Followed! ✅", payload: `UNLOCK_CONTENT_${params.ruleId}` },
    ],
  }
}

function buildCardAttachment(card: IGCard) {
  const buttons = (card.buttons || []).filter(b => b.title).map(b => ({
    type: b.type,
    title: b.title,
    url: b.type === "web_url" ? b.url : undefined,
    payload: b.type === "postback" ? b.payload : undefined,
  }))
  const element: any = { title: card.title, buttons }
  if (card.subtitle) element.subtitle = card.subtitle
  if (card.image_url?.startsWith("http")) element.image_url = card.image_url
  return {
    attachment: {
      type: "template",
      payload: { template_type: "generic", elements: [element] },
    },
  }
}

export async function sendTextDM(
  token: string,
  recipient: { id?: string; comment_id?: string },
  text: string,
): Promise<SendResult> {
  return post("me/messages", token, { recipient, message: { text } })
}

export async function sendCardDM(
  token: string,
  recipient: { id?: string; comment_id?: string },
  card: IGCard,
): Promise<SendResult> {
  return post("me/messages", token, { recipient, message: buildCardAttachment(card) })
}

export async function sendSenderAction(
  token: string,
  recipientId: string,
  action: "typing_on" | "typing_off" | "mark_seen",
): Promise<SendResult> {
  return post("me/messages", token, { recipient: { id: recipientId }, sender_action: action })
}

export async function replyToComment(token: string, commentId: string, message: string): Promise<SendResult> {
  return post(`${commentId}/replies`, token, { message })
}

export async function fetchProfile(token: string, igUserId: string): Promise<{ username?: string; name?: string } | null> {
  try {
    const res = await fetch(`${GRAPH}/${igUserId}?fields=username,name&access_token=${encodeURIComponent(token)}`, { signal: AbortSignal.timeout(5000) })
    const json = await res.json()
    if (!res.ok || json.error) return null
    return json
  } catch {
    return null
  }
}

export async function verifyFollowStatus(igScopedId: string, pageAccessToken: string): Promise<{ follows: boolean | null; error?: "auth" | "transient" }> {
  try {
    // NOTE: is_user_follow_business is unreliable — Instagram often returns undefined
    // even for real followers. Treat missing field as null (inconclusive), not false.
    const url = `${GRAPH}/${igScopedId}?fields=is_user_follow_business&access_token=${pageAccessToken}`
    const response = await fetch(url, { signal: AbortSignal.timeout(6000) })
    if (!response.ok) {
      if (response.status === 401 || response.status === 403) return { follows: null, error: "auth" }
      return { follows: null, error: "transient" }
    }
    const data = await response.json()
    if (data.error) return { follows: null, error: "transient" }
    // If field is absent/undefined, return null (inconclusive) not false
    if (data.is_user_follow_business === undefined) return { follows: null }
    return { follows: data.is_user_follow_business === true }
  } catch (error: any) {
    return { follows: null, error: "transient" }
  }
}

export function sleep(ms: number) {
  return new Promise(r => setTimeout(r, Math.min(ms, 8000)))
}

export async function subscribeAppToInstagram(token: string, igUserId?: string): Promise<SendResult> {
  try {
    // Try me/subscribed_apps first
    let res = await fetch(`${GRAPH}/me/subscribed_apps?subscribed_fields=comments,messages,messaging_postbacks&access_token=${encodeURIComponent(token)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    })
    let json = await res.json()
    console.log(`[ig-api] subscribeAppToInstagram (/me):`, JSON.stringify(json))

    if ((!res.ok || json.error) && igUserId) {
      // Fallback to explicit ID
      res = await fetch(`${GRAPH}/${igUserId}/subscribed_apps?subscribed_fields=comments,messages,messaging_postbacks&access_token=${encodeURIComponent(token)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      })
      json = await res.json()
      console.log(`[ig-api] subscribeAppToInstagram (${igUserId}):`, JSON.stringify(json))
    }

    if (!res.ok || json.error) {
      return { ok: false, error: json.error || `HTTP ${res.status}` }
    }
    return { ok: true, id: json.success ? "subscribed" : undefined }
  } catch (e) {
    console.error(`[ig-api] subscribeAppToInstagram error:`, e)
    return { ok: false, error: e }
  }
}

export async function getSubscribedApps(token: string, igUserId?: string): Promise<any> {
  try {
    let res = await fetch(`${GRAPH}/me/subscribed_apps?access_token=${encodeURIComponent(token)}`)
    let json = await res.json()
    if (json.error && igUserId) {
      res = await fetch(`${GRAPH}/${igUserId}/subscribed_apps?access_token=${encodeURIComponent(token)}`)
      json = await res.json()
    }
    return json
  } catch (e) {
    return null
  }
}
