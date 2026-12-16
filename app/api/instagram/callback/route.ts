import { type NextRequest, NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase/admin"

export const runtime = 'edge'

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code")
  const error = request.nextUrl.searchParams.get("error")

  console.log("[ig-callback] Starting callback. Code present:", !!code, "Error:", error)

  if (error || !code) {
    console.error("[ig-callback] OAuth error:", error)
    return NextResponse.redirect(new URL(`/dashboard/accounts?error=oauth_failed&detail=${encodeURIComponent(error || 'no_code')}`, request.url))
  }

  try {
    const appId = process.env.NEXT_PUBLIC_INSTAGRAM_APP_ID!
    const appSecret = process.env.INSTAGRAM_APP_SECRET!
    const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/instagram/callback`

    console.log("[ig-callback] Step 1: Exchanging code for token. App ID:", appId, "Redirect URI:", redirectUri)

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
      console.error("[ig-callback] Token exchange error:", JSON.stringify(tokenData))
      return NextResponse.redirect(new URL(`/dashboard/accounts?error=token_failed&detail=${encodeURIComponent(tokenData.error_message || JSON.stringify(tokenData))}`, request.url))
    }

    const shortToken = tokenData.access_token
    const igUserId = tokenData.user_id
    console.log("[ig-callback] Step 1 success. IG User ID:", igUserId)

    // 2. Exchange for long-lived token
    const longTokenRes = await fetch(`https://graph.instagram.com/access_token?grant_type=ig_exchange_token&client_secret=${appSecret}&access_token=${shortToken}`)
    const longTokenData = await longTokenRes.json()
    const hasLongToken = Boolean(longTokenData.access_token)
    if (!hasLongToken) {
      console.warn("[ig-callback] ⚠️ Long-lived token exchange failed, falling back to 1-hour short-lived token:", JSON.stringify(longTokenData))
    }
    const longToken = longTokenData.access_token || shortToken
    const expiresIn = hasLongToken ? (longTokenData.expires_in || 5184000) : 3600 // 60 days vs 1 hour fallback
    console.log("[ig-callback] Step 2:", hasLongToken ? "Long-lived token obtained." : "Using short-lived fallback.", "Expires in:", expiresIn, "seconds")

    // 3. Get IG username and profile info using /me
    console.log("[ig-callback] Step 3: Fetching profile info using /me...")
    let profileData: any = {}

    // First attempt: /me with full fields
    try {
      const profileRes = await fetch(`https://graph.instagram.com/me?fields=id,username,name,profile_picture_url,user_id&access_token=${encodeURIComponent(longToken)}`)
      profileData = await profileRes.json()
      console.log("[ig-callback] Step 3 /me response:", JSON.stringify(profileData))
    } catch (e) {
      console.warn("[ig-callback] /me full fetch error:", e)
    }

    // Fallback 1: /me with basic fields (id,username)
    if (!profileData.id && profileData.error) {
      console.warn("[ig-callback] Retrying /me with basic fields...")
      try {
        const basicRes = await fetch(`https://graph.instagram.com/me?fields=id,username,user_id&access_token=${encodeURIComponent(longToken)}`)
        profileData = await basicRes.json()
        console.log("[ig-callback] Step 3 /me basic response:", JSON.stringify(profileData))
      } catch (e) {
        console.warn("[ig-callback] /me basic fetch error:", e)
      }
    }

    // Fallback 2: explicit ID endpoint
    if (!profileData.id && igUserId) {
      console.warn("[ig-callback] Retrying with explicit igUserId...")
      try {
        const explicitRes = await fetch(`https://graph.instagram.com/v24.0/${igUserId}?fields=id,username&access_token=${encodeURIComponent(longToken)}`)
        const explicitData = await explicitRes.json()
        if (explicitData.id) profileData = explicitData
      } catch (e) {}
    }

    // We MUST use the Global Business ID (user_id) if available, because Webhooks use the Global ID.
    // If not available, fallback to the App-Scoped ID (id).
    const finalIgUserId = profileData.user_id || profileData.id || igUserId
    if (!finalIgUserId) {
      console.error("[ig-callback] No profile ID found:", JSON.stringify(profileData))
      return NextResponse.redirect(new URL(`/dashboard/accounts?error=no_ig_account&detail=${encodeURIComponent(JSON.stringify(profileData))}`, request.url))
    }

    const finalUsername = profileData.username || profileData.name || `ig_${String(finalIgUserId).slice(-6)}`

    // 4. Get current user from cookie/session
    console.log("[ig-callback] Step 4: Getting current user from session...")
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
    console.log("[ig-callback] Step 4 user:", user?.id || "NO USER FOUND")
    if (!user) {
      return NextResponse.redirect(new URL("/login?error=session_expired", request.url))
    }

    // 5. Upsert workspace
    console.log("[ig-callback] Step 5: Upserting workspace for user:", user.id, "ig_user_id:", finalIgUserId)
    const { data: userProfile } = await supabaseAdmin.from("users").select("plan").eq("id", user.id).maybeSingle()
    const userPlan = userProfile?.plan || "free"
    const dmLimitMonth = userPlan === "pro" ? 0 : 1000

    const { data: upsertData, error: upsertError } = await supabaseAdmin.from("workspaces").upsert({
      user_id: user.id,
      name: profileData.name || finalUsername,
      ig_user_id: String(finalIgUserId),
      ig_username: finalUsername,
      ig_access_token: longToken,
      ig_profile_pic: profileData.profile_picture_url || null,
      fb_page_id: null,
      fb_page_token: null,
      is_active: true,
      dm_limit_month: dmLimitMonth,
      ig_token_expires_at: new Date(Date.now() + expiresIn * 1000).toISOString(),
    }, { onConflict: "ig_user_id" })

    if (upsertError) {
      console.error("[ig-callback] Step 5 upsert error:", JSON.stringify(upsertError))
      return NextResponse.redirect(new URL(`/dashboard/accounts?error=db_error&detail=${encodeURIComponent(upsertError.message)}`, request.url))
    }

    // 6. Subscribe app to receive Instagram Webhooks for this account
    console.log("[ig-callback] Step 6: Subscribing app to Instagram Webhooks for account:", finalIgUserId)
    try {
      const { subscribeAppToInstagram } = await import("@/lib/instagram-api")
      const subResult = await subscribeAppToInstagram(longToken, String(finalIgUserId))
      console.log("[ig-callback] Webhook subscription result:", JSON.stringify(subResult))
    } catch (subErr) {
      console.warn("[ig-callback] Non-fatal: Webhook subscription failed during callback:", subErr)
    }

    console.log("[ig-callback] ✅ Success! Workspace upserted for @" + finalUsername)
    return NextResponse.redirect(new URL("/dashboard/accounts?success=connected", request.url))
  } catch (error: any) {
    console.error("[ig-callback] Uncaught error:", error?.message || error)
    return NextResponse.redirect(new URL(`/dashboard/accounts?error=unknown&detail=${encodeURIComponent(error?.message || 'unknown')}`, request.url))
  }
}
