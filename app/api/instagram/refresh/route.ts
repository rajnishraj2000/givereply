import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { refreshInstagramToken, isInstagramAuthError } from "@/lib/instagram-api"

export const runtime = 'edge'

const REFRESH_WINDOW_MS = 14 * 24 * 60 * 60 * 1000

// POST: Check and proactively refresh user's Instagram tokens expiring within 14 days
export async function POST() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { data: workspaces, error } = await supabase
      .from("workspaces")
      .select("id, ig_username, ig_access_token, ig_token_expires_at, is_active")
      .eq("user_id", user.id)

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    const updated: Array<{ id: string; status: string }> = []
    const now = Date.now()

    for (const ws of workspaces || []) {
      const expiresAtMs = ws.ig_token_expires_at ? new Date(ws.ig_token_expires_at).getTime() : null
      if (!ws.ig_access_token || (expiresAtMs !== null && expiresAtMs <= now)) {
        if (ws.is_active) {
          await supabase
            .from("workspaces")
            .update({ is_active: false, updated_at: new Date().toISOString() })
            .eq("id", ws.id)
            .eq("user_id", user.id)
        }
        updated.push({ id: ws.id, status: "expired" })
        continue
      }

      if (expiresAtMs === null || expiresAtMs - now < REFRESH_WINDOW_MS) {
        const res = await refreshInstagramToken(ws.ig_access_token)
        if (res.ok && res.access_token) {
          const newExpiry = new Date(now + (res.expires_in || 5184000) * 1000).toISOString()
          await supabase
            .from("workspaces")
            .update({
              ig_access_token: res.access_token,
              ig_token_expires_at: newExpiry,
              is_active: true,
              updated_at: new Date().toISOString(),
            })
            .eq("id", ws.id)
            .eq("user_id", user.id)
          updated.push({ id: ws.id, status: "refreshed" })
        } else if (isInstagramAuthError(res.error)) {
          await supabase
            .from("workspaces")
            .update({ is_active: false, updated_at: new Date().toISOString() })
            .eq("id", ws.id)
            .eq("user_id", user.id)
          updated.push({ id: ws.id, status: "expired" })
        } else {
          updated.push({ id: ws.id, status: "refresh_failed" })
        }
      } else {
        updated.push({ id: ws.id, status: "valid" })
      }
    }

    return NextResponse.json({ updated })
  } catch (error: any) {
    console.error("[ig-refresh] Error:", error)
    return NextResponse.json({ error: error?.message || "Internal error" }, { status: 500 })
  }
}
