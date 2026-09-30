import { type NextRequest, NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase/admin"
import { subscribeAppToInstagram, getSubscribedApps } from "@/lib/instagram-api"

export const runtime = 'edge'

export async function POST(request: NextRequest) {
  try {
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

    const { data: workspaces, error: wsError } = await supabaseAdmin
      .from("workspaces")
      .select("*")
      .eq("user_id", user.id)
      .eq("is_active", true)

    if (wsError || !workspaces || workspaces.length === 0) {
      return NextResponse.json({ error: "No active workspace found" }, { status: 404 })
    }

    const results = []
    for (const ws of workspaces) {
      const subRes = await subscribeAppToInstagram(ws.ig_access_token, ws.ig_user_id)
      const currentSubs = await getSubscribedApps(ws.ig_access_token, ws.ig_user_id)
      results.push({
        workspace_id: ws.id,
        ig_username: ws.ig_username,
        ig_user_id: ws.ig_user_id,
        subscription_result: subRes,
        current_subscriptions: currentSubs,
      })
    }

    return NextResponse.json({ success: true, results })
  } catch (error: any) {
    console.error("[ig-subscribe] Error:", error)
    return NextResponse.json({ error: error?.message || "Internal error" }, { status: 500 })
  }
}
