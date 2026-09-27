import { NextResponse } from "next/server"
import { createServerClient } from "@supabase/ssr"

// This route handles the OAuth callback from Google (and any other provider)
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get("code")
  const next = searchParams.get("next") ?? "/dashboard"

  if (code) {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return [...new Headers(request.headers).entries()]
              .filter(([key]) => key === "cookie")
              .flatMap(([, value]) =>
                value.split(";").map((c) => {
                  const [name, ...rest] = c.trim().split("=")
                  return { name, value: rest.join("=") }
                })
              )
          },
          setAll() {
            // Cookies are set in the response below
          },
        },
      }
    )

    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      // Get the user to create their profile
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        // Upsert user profile so that the public.users row always exists
        const { createClient } = await import("@supabase/supabase-js")
        const supabaseAdmin = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.SUPABASE_SERVICE_ROLE_KEY!,
        )
        await supabaseAdmin.from("users").upsert({
          id: user.id,
          email: user.email,
          name: user.user_metadata?.full_name || user.user_metadata?.name || "",
          avatar_url: user.user_metadata?.avatar_url || "",
          plan: "free",
        }, { onConflict: "id" })
      }

      const forwardedHost = request.headers.get("x-forwarded-host")
      const isLocalEnv = process.env.NODE_ENV === "development"

      if (isLocalEnv) {
        return NextResponse.redirect(`${origin}${next}`)
      } else if (forwardedHost) {
        return NextResponse.redirect(`https://${forwardedHost}${next}`)
      } else {
        return NextResponse.redirect(`${origin}${next}`)
      }
    }
  }

  // If something goes wrong, redirect to login with error
  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`)
}
