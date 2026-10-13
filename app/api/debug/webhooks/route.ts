import { type NextRequest, NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase/admin"

export const runtime = 'edge'

// Debug endpoint: Check webhook health, recent events, subscription status
export async function GET(request: NextRequest) {
  try {
    // Auth check
    const { createServerClient } = await import("@supabase/ssr")
    const { cookies } = await import("next/headers")
    const cookieStore = await cookies()

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) { return cookieStore.get(name)?.value },
          set() {},
          remove() {},
        },
      }
    )

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // 1. Get workspace info
    const { data: workspaces } = await supabaseAdmin
      .from("workspaces")
      .select("id, ig_user_id, ig_username, ig_access_token, is_active, dm_count_month, created_at")
      .eq("user_id", user.id)

    // 2. Get recent webhook events (last 20)
    const { data: webhookEvents, error: whError } = await supabaseAdmin
      .from("webhook_events")
      .select("id, event_type, processed, created_at, payload")
      .order("created_at", { ascending: false })
      .limit(20)

    // 3. Get active automations and recent contacts
    const wsIds = (workspaces || []).map(w => w.id)
    const { data: automations } = wsIds.length > 0
      ? await supabaseAdmin
          .from("automations")
          .select("id, name, trigger_source, trigger_type, trigger_keywords, trigger_post_ids, is_active, total_sent, total_triggered")
          .in("workspace_id", wsIds)
      : { data: [] }

    const { data: recentContacts } = wsIds.length > 0
      ? await supabaseAdmin
          .from("contacts")
          .select("id, ig_username, name, is_follower, tags, total_interactions, last_seen_at")
          .in("workspace_id", wsIds)
          .order("last_seen_at", { ascending: false })
          .limit(20)
      : { data: [] }

    // 5. Check webhook subscription status for each workspace
    const subscriptionChecks = []
    for (const ws of (workspaces || [])) {
      if (!ws.ig_access_token) continue
      try {
        const { getSubscribedApps } = await import("@/lib/instagram-api")
        const subs = await getSubscribedApps(ws.ig_access_token, ws.ig_user_id)
        subscriptionChecks.push({
          workspace_id: ws.id,
          ig_username: ws.ig_username,
          ig_user_id: ws.ig_user_id,
          subscriptions: subs,
        })
      } catch (e: any) {
        subscriptionChecks.push({
          workspace_id: ws.id,
          ig_username: ws.ig_username,
          error: e.message,
        })
      }
    }

    // 6. Check env config (redacted)
    const envCheck = {
      NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL || "NOT SET",
      INSTAGRAM_APP_SECRET: process.env.INSTAGRAM_APP_SECRET ? "✅ SET" : "❌ NOT SET",
      INSTAGRAM_WEBHOOK_VERIFY_TOKEN: process.env.INSTAGRAM_WEBHOOK_VERIFY_TOKEN ? "✅ SET" : "❌ NOT SET",
      NEXT_PUBLIC_INSTAGRAM_APP_ID: process.env.NEXT_PUBLIC_INSTAGRAM_APP_ID || "NOT SET",
      QSTASH_TOKEN: process.env.QSTASH_TOKEN && process.env.QSTASH_TOKEN !== "xxx" ? "✅ SET" : "❌ NOT SET (direct processing)",
      SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY ? "✅ SET" : "❌ NOT SET",
      webhook_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/instagram/webhook`,
    }

    // 7. Summarize webhook events
    const eventSummary = (webhookEvents || []).map(e => ({
      id: e.id,
      event_type: e.event_type,
      processed: e.processed,
      created_at: e.created_at,
      has_entry: !!e.payload?.entry,
      entry_count: e.payload?.entry?.length || 0,
      // Extract key info from payload without exposing tokens
      entry_ids: (e.payload?.entry || []).map((en: any) => en.id),
      has_changes: (e.payload?.entry || []).some((en: any) => en.changes?.length > 0),
      has_messaging: (e.payload?.entry || []).some((en: any) => en.messaging?.length > 0),
      change_fields: (e.payload?.entry || []).flatMap((en: any) => (en.changes || []).map((c: any) => c.field)),
    }))

    return NextResponse.json({
      timestamp: new Date().toISOString(),
      user_id: user.id,
      env: envCheck,
      workspaces: (workspaces || []).map(w => ({
        ...w,
        ig_access_token: w.ig_access_token ? `${w.ig_access_token.slice(0, 10)}...` : "MISSING",
      })),
      automations: automations || [],
      webhook_subscriptions: subscriptionChecks,
      recent_webhook_events: eventSummary,
      recent_contacts: recentContacts || [],
      webhook_events_error: whError?.message,
    })
  } catch (error: any) {
    console.error("[debug/webhooks] Error:", error)
    return NextResponse.json({ error: error?.message || "Internal error" }, { status: 500 })
  }
}
