import { NextResponse } from "next/server"

export const runtime = 'edge'

// Redirect to Instagram OAuth to connect Instagram Business/Creator account directly
export async function GET() {
  const appId = process.env.NEXT_PUBLIC_INSTAGRAM_APP_ID
  const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/instagram/callback`
  const scope = "instagram_business_basic,instagram_business_manage_messages,instagram_business_manage_comments"

  const url = `https://www.instagram.com/oauth/authorize?client_id=${appId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${scope}&response_type=code`

  return NextResponse.redirect(url)
}
