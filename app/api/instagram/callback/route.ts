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
    const tokenParams = new URLSearchParams()
    tokenParams.append("client_id", appId)
    tokenParams.append("client_secret", appSecret)
    tokenParams.append("grant_type", "authorization_code")
    tokenParams.append("redirect_uri", redirectUri)
    tokenParams.append("code", code)

    const tokenRes = await fetch("https://api.instagram.com/oauth/access_token", {
      method: "POST",
      body: tokenParams,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      }
    })
    const tokenData = await tokenRes.json()

    if (tokenData.error_message || !tokenData.access_token) {
      console.error("[ig-callback] Token exchange error:", tokenData)
      return NextResponse.redirect(new URL("/dashboard/accounts?error=token_failed", request.url))
    }

    const shortToken = tokenData.access_token
    const igUserId = tokenData.user_id

    // 2. Exchange for long-lived token
    const longTokenRes = await fetch(`https://graph.instagram.com/access_token?grant_type=ig_exchange_token&client_secret=${appSecret}&access_token=${shortToken}`)
    const longTokenData = await longTokenRes.json()
    const longToken = longTokenData.access_token || shortToken
    const expiresIn = longTokenData.expires_in || 5184000 // default 60 days

    // 3. Get IG username and profile info
    const profileRes = await fetch(`https://graph.instagram.com/v24.0/${igUserId}?fields=id,username,name,profile_picture_url&access_token=${longToken}`)
    const profileData = await profileRes.json()

    if (!profileData.id) {
       return NextResponse.redirect(new URL("/dashboard/accounts?error=no_ig_account", request.url))
    }

    // 4. Get current user from cookie/session
    // We need to identify which user initiated this OAuth flow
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

    // 5. Upsert workspace
    await supabaseAdmin.from("workspaces").upsert({
      user_id: user.id,
      name: profileData.name || profileData.username || "Instagram Account",
      ig_user_id: profileData.id,
      ig_username: profileData.username,
      ig_access_token: longToken,
      ig_profile_pic: profileData.profile_picture_url,
      fb_page_id: null,
      fb_page_token: null,
      is_active: true,
      ig_token_expires_at: new Date(Date.now() + expiresIn * 1000).toISOString(),
    }, { onConflict: "ig_user_id" })

    return NextResponse.redirect(new URL("/dashboard/accounts?success=connected", request.url))
  } catch (error) {
    console.error("[ig-callback] Error:", error)
    return NextResponse.redirect(new URL("/dashboard/accounts?error=unknown", request.url))
  }
}
