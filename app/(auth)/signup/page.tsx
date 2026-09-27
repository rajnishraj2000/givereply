"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Send, ArrowRight, Loader2, Eye, EyeOff, Shield, Check, X } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

// Password strength checker
function getPasswordStrength(pw: string): { score: number; label: string; color: string } {
  let score = 0
  if (pw.length >= 8) score++
  if (pw.length >= 12) score++
  if (/[A-Z]/.test(pw)) score++
  if (/[0-9]/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++

  if (score <= 1) return { score, label: "Weak", color: "bg-red-500" }
  if (score <= 2) return { score, label: "Fair", color: "bg-orange-500" }
  if (score <= 3) return { score, label: "Good", color: "bg-yellow-500" }
  return { score, label: "Strong", color: "bg-green-500" }
}

export default function SignupPage() {
  const router = useRouter()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState("")

  const strength = getPasswordStrength(password)

  const passwordChecks = [
    { label: "At least 8 characters", passed: password.length >= 8 },
    { label: "One uppercase letter", passed: /[A-Z]/.test(password) },
    { label: "One number", passed: /[0-9]/.test(password) },
    { label: "One special character", passed: /[^A-Za-z0-9]/.test(password) },
  ]

  const handleGoogleSignup = async () => {
    setGoogleLoading(true)
    setError("")
    try {
      const supabase = createClient()
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/api/auth/callback`,
          queryParams: {
            access_type: "offline",
            prompt: "consent",
          },
        },
      })
      if (authError) throw authError
    } catch (err: any) {
      setError(err.message || "Google sign-up failed")
      setGoogleLoading(false)
    }
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    // Strict validation
    const trimmedName = name.trim()
    if (trimmedName.length < 2) {
      setError("Please enter your full name (at least 2 characters)")
      setLoading(false)
      return
    }
    if (!/^[a-zA-Z\s.'-]+$/.test(trimmedName)) {
      setError("Name can only contain letters, spaces, dots, hyphens, and apostrophes")
      setLoading(false)
      return
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long")
      setLoading(false)
      return
    }
    if (strength.score < 2) {
      setError("Password is too weak. Add uppercase letters, numbers, or special characters.")
      setLoading(false)
      return
    }

    try {
      const supabase = createClient()
      const { data, error: authError } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: { name: trimmedName },
          emailRedirectTo: `${window.location.origin}/api/auth/callback`,
        },
      })
      if (authError) throw authError

      // Create user profile in public.users
      if (data.user) {
        await supabase.from("users").upsert({
          id: data.user.id,
          email: email.trim().toLowerCase(),
          name: trimmedName,
          plan: "free",
        })
      }

      router.push("/dashboard")
    } catch (err: any) {
      // Sanitize error messages to not leak info
      const msg = err.message?.toLowerCase() || ""
      if (msg.includes("already registered") || msg.includes("already been registered")) {
        setError("An account with this email already exists. Try signing in instead.")
      } else if (msg.includes("rate limit")) {
        setError("Too many attempts. Please wait a moment and try again.")
      } else {
        setError(err.message || "Signup failed. Please try again.")
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="glass-card p-8 sm:p-10 animate-slide-up">
      {/* Logo */}
      <div className="flex items-center gap-2.5 mb-8">
        <div className="size-10 rounded-xl bg-primary flex items-center justify-center">
          <Send className="size-[18px] text-primary-foreground" />
        </div>
        <span className="text-xl font-bold tracking-tight">GiveReply</span>
      </div>

      <h1 className="text-2xl font-bold tracking-tight">Get Started</h1>
      <p className="text-sm text-muted-foreground mt-1">Create your account in seconds</p>

      {/* Google Sign Up */}
      <button
        onClick={handleGoogleSignup}
        disabled={googleLoading}
        className="mt-6 w-full h-12 rounded-xl border border-border bg-background flex items-center justify-center gap-3 text-sm font-semibold hover:bg-secondary/80 disabled:opacity-50 transition-all"
      >
        {googleLoading ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <>
            <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
              <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 01-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4" />
              <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z" fill="#34A853" />
              <path d="M3.964 10.71A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.997 8.997 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05" />
              <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335" />
            </svg>
            Sign up with Google
          </>
        )}
      </button>

      {/* Divider */}
      <div className="flex items-center gap-4 my-6">
        <div className="flex-1 h-px bg-border" />
        <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">or</span>
        <div className="flex-1 h-px bg-border" />
      </div>

      <form onSubmit={handleSignup} className="space-y-4">
        {error && (
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {/* Name */}
        <div className="space-y-1.5">
          <label htmlFor="name" className="text-sm font-medium">Full Name</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="John Doe"
            required
            autoComplete="name"
            maxLength={20}
            className="w-full h-11 rounded-xl border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-all"
          />
          {name.length >= 20 && (
            <p className="text-[11px] text-orange-500 font-medium">Maximum 20 characters allowed</p>
          )}
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <label htmlFor="email" className="text-sm font-medium">Email Address</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            autoComplete="email"
            maxLength={255}
            className="w-full h-11 rounded-xl border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-all"
          />
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <label htmlFor="password" className="text-sm font-medium">Password</label>
          <div className="relative">
            <input
              id="password"
              type={showPw ? "text" : "password"}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Create a strong password"
              required
              minLength={8}
              autoComplete="new-password"
              className="w-full h-11 rounded-xl border border-input bg-background px-4 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-all"
            />
            <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
              {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>

          {/* Password strength indicator */}
          {password.length > 0 && (
            <div className="space-y-2 pt-1">
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1.5 rounded-full bg-secondary overflow-hidden flex gap-0.5">
                  {[1, 2, 3, 4].map(i => (
                    <div
                      key={i}
                      className={`flex-1 rounded-full transition-all duration-300 ${i <= strength.score ? strength.color : "bg-secondary"}`}
                    />
                  ))}
                </div>
                <span className={`text-[11px] font-medium ${strength.score <= 1 ? "text-red-500" : strength.score <= 2 ? "text-orange-500" : strength.score <= 3 ? "text-yellow-500" : "text-green-500"}`}>
                  {strength.label}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                {passwordChecks.map(check => (
                  <div key={check.label} className={`flex items-center gap-1.5 text-[11px] ${check.passed ? "text-green-500" : "text-muted-foreground"}`}>
                    {check.passed ? <Check className="size-3" /> : <X className="size-3" />}
                    {check.label}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Meta-verified partner badge */}
        <div className="flex items-start gap-3 rounded-xl bg-primary/5 border border-primary/10 px-4 py-3">
          <Shield className="size-5 text-primary mt-0.5 shrink-0" />
          <div>
            <p className="text-xs font-semibold text-primary">Safe & Secure</p>
            <p className="text-[11px] text-muted-foreground leading-relaxed mt-0.5">
              We use official Instagram APIs only. Your account stays in full control.
            </p>
          </div>
        </div>

        {/* Terms agreement */}
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          By joining you agree to our{" "}
          <Link href="/terms" className="text-primary hover:underline font-medium">Terms & Conditions</Link>
          {" & "}
          <Link href="/privacy" className="text-primary hover:underline font-medium">Privacy Policy</Link>
        </p>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-12 rounded-xl bg-primary text-primary-foreground font-semibold text-sm flex items-center justify-center gap-2 hover:bg-primary/90 disabled:opacity-50 transition-all glow-primary-hover"
        >
          {loading ? <Loader2 className="size-4 animate-spin" /> : <>Create Account <ArrowRight className="size-4" /></>}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="text-primary font-semibold hover:underline">Sign in</Link>
      </p>
    </div>
  )
}
