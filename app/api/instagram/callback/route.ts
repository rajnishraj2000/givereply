import { type NextRequest, NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase/admin"

export const runtime = 'edge'

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code")
  const error = request.nextUrl.searchParams.get("error")

  if (error || !code) {
    console.error("[ig-callback] OAuth error:", error)
    return NextResponse.redirect(new URL("/dashboard/accounts?error=oauth_failed", request.url))
  }

  try {
    const appId = process.env.NEXT_PUBLIC_INSTAGRAM_APP_ID!
    const appSecret = process.env.INSTAGRAM_APP_SECRET!
    const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/instagram/callback`

    // 1. Exchange code for short-lived token
    const tokenRes = await fetch(`https://graph.facebook.com/v24.0/oauth/access_token?client_id=${appId}&redirect_uri=${encodeURIComponent(redirectUri)}&client_secret=${appSecret}&code=${code}`)
    const tokenData = await tokenRes.json()

    if (tokenData.error) {
      console.error("[ig-callback] Token exchange error:", tokenData.error)
      return NextResponse.redirect(new URL("/dashboard/accounts?error=token_failed", request.url))
    }

    const shortToken = tokenData.access_token

    // 2. Exchange for long-lived token
    const longTokenRes = await fetch(`https://graph.facebook.com/v24.0/oauth/access_token?grant_type=fb_exchange_token&client_id=${appId}&client_secret=${appSecret}&fb_exchange_token=${shortToken}`)
    const longTokenData = await longTokenRes.json()
    const longToken = longTokenData.access_token || shortToken

    // 3. Get Facebook Pages
    const pagesRes = await fetch(`https://graph.facebook.com/v24.0/me/accounts?access_token=${longToken}`)
    const pagesData = await pagesRes.json()
    const page = pagesData.data?.[0]

    if (!page) {
      return NextResponse.redirect(new URL("/dashboard/accounts?error=no_page", request.url))
    }

    // 4. Get Instagram Business Account linked to the page
    const igRes = await fetch(`https://graph.facebook.com/v24.0/${page.id}?fields=instagram_business_account&access_token=${page.access_token}`)
    const igData = await igRes.json()
    const igAccountId = igData.instagram_business_account?.id

    if (!igAccountId) {
      return NextResponse.redirect(new URL("/dashboard/accounts?error=no_ig_account", request.url))
    }

    // 5. Get IG username
    const profileRes = await fetch(`https://graph.instagram.com/v24.0/${igAccountId}?fields=username,name,profile_picture_url&access_token=${page.access_token}`)
    const profileData = await profileRes.json()

    // 6. Get current user from cookie/session
    // We need to identify which user initiated this OAuth flow
    // Using a simple approach: get the most recently active user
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
      return NextResponse.redirect(new URL("/login", request.url))
    }

    // 7. Upsert workspace
    await supabaseAdmin.from("workspaces").upsert({
      user_id: user.id,
      name: profileData.name || profileData.username || "Instagram Account",
      ig_user_id: igAccountId,
      ig_username: profileData.username,
      ig_access_token: page.access_token,
      ig_profile_pic: profileData.profile_picture_url,
      fb_page_id: page.id,
      fb_page_token: page.access_token,
      is_active: true,
      ig_token_expires_at: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(), // ~60 days
    }, { onConflict: "ig_user_id" })

    // Subscribe to webhooks for this page
    try {
      await fetch(`https://graph.facebook.com/v24.0/${page.id}/subscribed_apps?subscribed_fields=messages,messaging_postbacks&access_token=${page.access_token}`, { method: "POST" })
    } catch (e) {
      console.warn("[ig-callback] Webhook subscription failed:", e)
    }

    return NextResponse.redirect(new URL("/dashboard/accounts?success=connected", request.url))
  } catch (error) {
    console.error("[ig-callback] Error:", error)
    return NextResponse.redirect(new URL("/dashboard/accounts?error=unknown", request.url))
  }
}
