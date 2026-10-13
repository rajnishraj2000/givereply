import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { syncUserPlan } from "@/lib/sync-plan"

export const runtime = 'edge'

// GET: Check and sync the user's current plan (auto-downgrades expired Pro)
export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const currentPlan = await syncUserPlan(user.id)

    return NextResponse.json({ plan: currentPlan })
  } catch (error) {
    console.error("[billing] Sync plan error:", error)
    return NextResponse.json({ error: "Failed to sync plan" }, { status: 500 })
  }
}
