import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export const runtime = 'edge'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const workspaceId = request.nextUrl.searchParams.get("workspace_id")
    if (!workspaceId) {
      return NextResponse.json({ error: "Missing workspace_id" }, { status: 400 })
    }

    const { data: workspace, error: wsError } = await supabase
      .from("workspaces")
      .select("ig_access_token, ig_user_id")
      .eq("id", workspaceId)
      .eq("user_id", user.id)
      .maybeSingle()

    if (wsError || !workspace) {
      return NextResponse.json({ error: "Workspace not found" }, { status: 404 })
    }

    const url = `https://graph.instagram.com/v24.0/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp&limit=15&access_token=${encodeURIComponent(workspace.ig_access_token)}`
    const res = await fetch(url)
    const json = await res.json()

    if (json.error) {
      console.error("[ig-media] Error fetching media:", json.error)
      return NextResponse.json({ error: json.error.message, posts: [] }, { status: 400 })
    }

    return NextResponse.json({ posts: json.data || [] })
  } catch (error: any) {
    console.error("[ig-media] Uncaught error:", error)
    return NextResponse.json({ error: error?.message || "Internal error", posts: [] }, { status: 500 })
  }
}
