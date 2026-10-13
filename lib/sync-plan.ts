import { supabaseAdmin } from "@/lib/supabase/admin"

/**
 * Checks if a user's Pro subscription has expired and downgrades them to Free.
 * 
 * This is a "self-healing" check — called inline during DM processing and
 * dashboard loads. No external cron job needed.
 * 
 * Returns the user's current (possibly updated) plan.
 */
export async function syncUserPlan(userId: string): Promise<string> {
  // Get user's current plan
  const { data: user } = await supabaseAdmin
    .from("users")
    .select("plan")
    .eq("id", userId)
    .single()

  if (!user || user.plan !== "pro") {
    return user?.plan || "free"
  }

  // Check if they have an active subscription that hasn't expired
  const { data: activeSub } = await supabaseAdmin
    .from("subscriptions")
    .select("id, current_period_end, status")
    .eq("user_id", userId)
    .eq("status", "active")
    .order("current_period_end", { ascending: false })
    .limit(1)
    .maybeSingle()

  // If no active subscription exists, or it has expired → downgrade
  if (!activeSub || new Date(activeSub.current_period_end) < new Date()) {
    console.log(`[sync-plan] Pro subscription expired for user ${userId}. Downgrading to free.`)

    // Downgrade user plan
    await supabaseAdmin
      .from("users")
      .update({ plan: "free", updated_at: new Date().toISOString() })
      .eq("id", userId)

    // Mark subscription as expired
    if (activeSub) {
      await supabaseAdmin
        .from("subscriptions")
        .update({ status: "expired", updated_at: new Date().toISOString() })
        .eq("id", activeSub.id)
    }

    // Reset workspace DM limits back to free tier (1,000/month)
    await supabaseAdmin
      .from("workspaces")
      .update({ dm_limit_month: 1000 })
      .eq("user_id", userId)

    return "free"
  }

  return "pro"
}
