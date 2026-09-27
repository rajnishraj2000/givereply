import { NextResponse } from "next/server"

export const runtime = 'edge'

// Redirect to Instagram OAuth using the native Business Login flow
export async function GET() {
  const appId = process.env.NEXT_PUBLIC_INSTAGRAM_APP_ID
  const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/instagram/callback`
  
  // Scopes required for the Instagram-native Business flow
  const scope = "instagram_business_basic,instagram_business_manage_comments,instagram_business_manage_messages"

  // This specific URL structure triggers the native Instagram business auth flow (same as LinkPlease)
  // It handles asking users to upgrade to a professional account inline if they aren't one already.
  const url = `https://www.instagram.com/oauth/authorize?enable_fb_login=1&force_reauth=0&client_id=${appId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent(scope)}`

  return NextResponse.redirect(url)
}
