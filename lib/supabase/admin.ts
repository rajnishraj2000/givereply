import { createClient, type SupabaseClient } from "@supabase/supabase-js"

// Service-role client bypasses RLS — use only in API routes / server actions
// Lazy-initialized to avoid crashing during build when env vars are not set
let _admin: SupabaseClient | null = null

export function getSupabaseAdmin(): SupabaseClient {
  if (!_admin) {
    _admin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false } }
    )
  }
  return _admin
}

// Backward-compatible export (getter triggers lazy init at runtime, not build time)
export const supabaseAdmin = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    return (getSupabaseAdmin() as any)[prop]
  },
})
