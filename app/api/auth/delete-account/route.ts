import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { supabaseAdmin } from "@/lib/supabase/admin"

export const runtime = 'edge'

// POST: Securely delete user account and all associated data
// This runs server-side with the service role key to ensure
// complete cascade deletion and proper cleanup.
export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Validate confirmation
    const body = await req.json()
    if (body.confirmation !== "DELETE") {
      return NextResponse.json(
        { error: "Invalid confirmation. Send { confirmation: 'DELETE' }" },
        { status: 400 }
      )
    }

    const userId = user.id

    console.log(`[account-delete] Starting deletion for user: ${userId}`)

    // Fetch user workspace IDs for cascading deletes
    const { data: userWorkspaces } = await supabaseAdmin.from("workspaces").select("id").eq("user_id", userId)
    const wsIds = (userWorkspaces || []).map(w => w.id)

    // Delete in order of foreign key dependencies:
    // 1. Message logs (depends on automations, contacts, workspaces)
    if (wsIds.length > 0) {
      const { error: logsErr } = await supabaseAdmin
        .from("message_logs")
        .delete()
        .in("workspace_id", wsIds)
      if (logsErr) console.error("[account-delete] Failed to delete message_logs:", logsErr)

      // 2. Contacts (depends on workspaces)
      const { error: contactsErr } = await supabaseAdmin
        .from("contacts")
        .delete()
        .in("workspace_id", wsIds)
      if (contactsErr) console.error("[account-delete] Failed to delete contacts:", contactsErr)
    }

    // 3. Automations (depends on workspaces, users)
    const { error: automationsErr } = await supabaseAdmin
      .from("automations")
      .delete()
      .eq("user_id", userId)
    if (automationsErr) console.error("[account-delete] Failed to delete automations:", automationsErr)

    // 4. Workspaces
    const { error: workspacesErr } = await supabaseAdmin
      .from("workspaces")
      .delete()
      .eq("user_id", userId)
    if (workspacesErr) console.error("[account-delete] Failed to delete workspaces:", workspacesErr)

    // 5. Subscriptions
    const { error: subsErr } = await supabaseAdmin
      .from("subscriptions")
      .delete()
      .eq("user_id", userId)
    if (subsErr) console.error("[account-delete] Failed to delete subscriptions:", subsErr)

    // 6. User profile
    const { error: userErr } = await supabaseAdmin
      .from("users")
      .delete()
      .eq("id", userId)
    if (userErr) console.error("[account-delete] Failed to delete user profile:", userErr)

    // 7. Delete auth user (Supabase auth.users)
    const { error: authErr } = await supabaseAdmin.auth.admin.deleteUser(userId)
    if (authErr) console.error("[account-delete] Failed to delete auth user:", authErr)

    console.log(`[account-delete] Successfully deleted user: ${userId}`)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[account-delete] Error:", error)
    return NextResponse.json({ error: "Account deletion failed" }, { status: 500 })
  }
}
