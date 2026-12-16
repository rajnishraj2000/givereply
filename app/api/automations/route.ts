import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { canUseFollowGate, canUseFollowUp } from "@/lib/plans"
import { invalidateWebhookCache } from "@/lib/webhook-cache"

export const runtime = 'edge'

async function invalidateWorkspaceCache(supabase: any, workspaceId: string | undefined) {
  if (!workspaceId) return
  const { data: ws } = await supabase
    .from("workspaces")
    .select("ig_user_id")
    .eq("id", workspaceId)
    .maybeSingle()
  if (ws?.ig_user_id) {
    await invalidateWebhookCache(ws.ig_user_id)
  }
}

function sanitizeAutomationPayload(body: Record<string, any>, userPlan: string) {
  const allowed: Record<string, any> = {}

  if (typeof body.workspace_id === "string") allowed.workspace_id = body.workspace_id
  if (typeof body.name === "string") allowed.name = body.name
  if (typeof body.type === "string") allowed.type = body.type
  if (typeof body.is_active === "boolean") allowed.is_active = body.is_active
  if (typeof body.trigger_type === "string") allowed.trigger_type = body.trigger_type
  if (Array.isArray(body.trigger_keywords)) {
    allowed.trigger_keywords = body.trigger_keywords.filter((k): k is string => typeof k === "string")
  }
  if (Array.isArray(body.trigger_post_ids)) {
    allowed.trigger_post_ids = body.trigger_post_ids.filter((id): id is string => typeof id === "string")
  }
  if (typeof body.trigger_source === "string") allowed.trigger_source = body.trigger_source
  if (typeof body.response_message === "string") allowed.response_message = body.response_message
  if (Array.isArray(body.response_variants)) {
    allowed.response_variants = body.response_variants.filter((v): v is string => typeof v === "string")
  }
  if (typeof body.include_link === "boolean") allowed.include_link = body.include_link
  if (typeof body.link_url === "string" || body.link_url === null) allowed.link_url = body.link_url
  if (typeof body.require_email === "boolean") allowed.require_email = body.require_email

  // Enforce Pro-only features server-side
  if (typeof body.require_follow === "boolean") {
    allowed.require_follow = body.require_follow && canUseFollowGate(userPlan)
  }
  if (Array.isArray(body.follow_up_steps)) {
    allowed.follow_up_steps = canUseFollowUp(userPlan) ? body.follow_up_steps : []
  }

  return allowed
}

// GET: List automations for current user
export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data, error } = await supabase
    .from("automations")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

// POST: Create automation
export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data: profile } = await supabase.from("users").select("plan").eq("id", user.id).maybeSingle()
  const userPlan = profile?.plan || "free"

  const body = await req.json()
  const payload = sanitizeAutomationPayload(body, userPlan)

  const { data, error } = await supabase.from("automations").insert({
    ...payload,
    user_id: user.id,
  }).select().single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  await invalidateWorkspaceCache(supabase, data?.workspace_id)
  return NextResponse.json(data)
}

// PATCH: Update automation
export async function PATCH(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data: profile } = await supabase.from("users").select("plan").eq("id", user.id).maybeSingle()
  const userPlan = profile?.plan || "free"

  const body = await req.json()
  const { id } = body
  if (!id || typeof id !== "string") {
    return NextResponse.json({ error: "Missing id" }, { status: 400 })
  }

  const updates = sanitizeAutomationPayload(body, userPlan)

  const { data, error } = await supabase
    .from("automations")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  await invalidateWorkspaceCache(supabase, data?.workspace_id)
  return NextResponse.json(data)
}

// DELETE: Delete automation
export async function DELETE(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const id = searchParams.get("id")
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })

  const { data: existing } = await supabase
    .from("automations")
    .select("workspace_id")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle()

  const { error } = await supabase.from("automations").delete().eq("id", id).eq("user_id", user.id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  await invalidateWorkspaceCache(supabase, existing?.workspace_id)
  return NextResponse.json({ success: true })
}
