import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

// --- FIX #5: API routes that require authentication ---
const PROTECTED_API_ROUTES = [
  "/api/billing/",
  "/api/automations",
  "/api/contacts",
  "/api/instagram/connect",
  "/api/instagram/media",
  "/api/instagram/refresh",
  "/api/instagram/subscribe",
  "/api/debug/",
  "/api/auth/delete-account",
]

// External webhook endpoints authenticated via cryptographic signature in their route handlers
const PUBLIC_API_ROUTES = [
  "/api/billing/webhook",
]

export async function middleware(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  // Skip auth checks for external signature-verified webhooks
  const pathname = request.nextUrl.pathname
  if (PUBLIC_API_ROUTES.some(route => pathname.startsWith(route))) {
    const res = NextResponse.next()
    res.headers.set("X-Content-Type-Options", "nosniff")
    res.headers.set("X-Frame-Options", "DENY")
    res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin")
    res.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
    return res
  }

  // Skip auth checks if Supabase is not configured (e.g. during build)
  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.next()
  }

  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Protect dashboard routes
  if (!user && request.nextUrl.pathname.startsWith("/dashboard")) {
    const url = request.nextUrl.clone()
    url.pathname = "/login"
    return NextResponse.redirect(url)
  }

  // --- FIX #5: Protect API routes that need auth (defense-in-depth) ---
  // Individual route handlers still verify auth themselves, but this
  // catches misconfigured routes early.
  if (!user) {
    const pathname = request.nextUrl.pathname
    const isProtectedApi = PROTECTED_API_ROUTES.some(route => pathname.startsWith(route))
    if (isProtectedApi) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
  }

  // Redirect logged-in users away from auth pages
  if (user && (request.nextUrl.pathname === "/login" || request.nextUrl.pathname === "/signup")) {
    const url = request.nextUrl.clone()
    url.pathname = "/dashboard"
    return NextResponse.redirect(url)
  }

  // Add security headers to all responses
  supabaseResponse.headers.set("X-Content-Type-Options", "nosniff")
  supabaseResponse.headers.set("X-Frame-Options", "DENY")
  supabaseResponse.headers.set("Referrer-Policy", "strict-origin-when-cross-origin")
  supabaseResponse.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()")

  return supabaseResponse
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/login",
    "/signup",
    "/api/billing/:path*",
    "/api/automations/:path*",
    "/api/contacts/:path*",
    "/api/instagram/connect",
    "/api/instagram/media",
    "/api/instagram/refresh",
    "/api/instagram/subscribe",
    "/api/debug/:path*",
    "/api/auth/delete-account",
  ],
}
