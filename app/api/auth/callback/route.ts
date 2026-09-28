import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { supabaseAdmin } from "@/lib/supabase/admin"

export const runtime = 'edge'

// Validates that the redirect path is safe (relative path only, no open redirect)
function getSafeRedirectPath(next: string | null): string {
  const defaultPath = "/dashboard"
  if (!next) return defaultPath

  // Must start with exactly one "/" and not "//" (protocol-relative URL attack)
  // Must not contain backslashes or control characters
  if (
    !next.startsWith("/") ||
    next.startsWith("//") ||
    next.includes("\\") ||
    next.includes("\0") ||
    /[^\x20-\x7E]/.test(next)
  ) {
    return defaultPath
  }

  // Block any URL that contains a scheme (e.g. /foo:bar is fine, but javascript: or data: are not)
  try {
    // If it parses as an absolute URL, it's not a safe relative path
    new URL(next, "http://test.invalid")
    // That always succeeds for relative paths, so also check for ":" before first "/"
    const colonIndex = next.indexOf(":")
    const slashIndex = next.indexOf("/", 1)
    if (colonIndex !== -1 && (slashIndex === -1 || colonIndex < slashIndex)) {
      return defaultPath
    }
  } catch {
    return defaultPath
  }

  return next
}

// This route handles the OAuth callback from Google (and any other provider)
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get("code")
  const next = getSafeRedirectPath(searchParams.get("next"))

  if (code) {
    const supabase = await createClient()

    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      // Get the user to create their profile
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        // --- FIX #2: Use INSERT with onConflict to avoid overwriting existing plan ---
        // Previously this upserted with plan: "free" on every login,
        // which would downgrade Pro users back to free.
        const { data: existingUser } = await supabaseAdmin
          .from("users")
          .select("id")
          .eq("id", user.id)
          .maybeSingle()

        if (!existingUser) {
          // First-time user: create profile with free plan
          await supabaseAdmin.from("users").insert({
            id: user.id,
            email: user.email,
            name: user.user_metadata?.full_name || user.user_metadata?.name || "",
            avatar_url: user.user_metadata?.avatar_url || "",
            plan: "free",
          })
        } else {
          // Returning user: only update non-sensitive fields (name, avatar)
          // Do NOT touch the plan field
          await supabaseAdmin.from("users").update({
            name: user.user_metadata?.full_name || user.user_metadata?.name || undefined,
            avatar_url: user.user_metadata?.avatar_url || undefined,
            updated_at: new Date().toISOString(),
          }).eq("id", user.id)
        }
      }

      // --- FIX #1: Always redirect to origin + validated path ---
      // Removed x-forwarded-host redirect which could be spoofed
      // to redirect users to attacker-controlled domains
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  // If something goes wrong, redirect to login with error
  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`)
}
