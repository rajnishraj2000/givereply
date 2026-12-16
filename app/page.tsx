"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Logo } from "@/components/logo"
import { useTheme } from "@/components/theme-provider"
import {
  MessageSquare, Zap, Shield, Users, Crown, Check, ChevronDown,
  ArrowRight, Sparkles, Send, Eye, UserPlus, Clock,
  ShieldCheck, Lock, GraduationCap, ShoppingBag, Briefcase,
  Sun, Moon, Menu, X, Heart, CheckCircle2, XCircle, Wand2, Download
} from "lucide-react"
import { FAQPageSchema, SoftwareApplicationSchema, HowToAutomateInstagramDmSchema } from "@/components/structured-data"

/* ─────────────── Interactive Hero Demo ─────────────── */
const DEMO_SCENARIOS: Record<string, {
  keyword: string
  comment: string
  publicReply: string
  dmTitle: string
  dmBody: string
  dmLink: string
}> = {
  LINK: {
    keyword: "LINK",
    comment: "LINK please!",
    publicReply: "Sent! Check your inbox ✨",
    dmTitle: "Creator Toolkit Link",
    dmBody: "Hey! Thanks for commenting on the Reel — here is the exact resource link you asked for:",
    dmLink: "givereply.com/creator-kit",
  },
  GUIDE: {
    keyword: "GUIDE",
    comment: "GUIDE",
    publicReply: "Check your DMs! 📥",
    dmTitle: "2026 Reel Growth Playbook",
    dmBody: "Here is your free PDF playbook with all 15 viral hook templates inside:",
    dmLink: "givereply.com/reel-playbook.pdf",
  },
  DISCOUNT: {
    keyword: "DISCOUNT",
    comment: "DISCOUNT",
    publicReply: "Just dropped the code in your DMs! 🚀",
    dmTitle: "Exclusive 25% Off Code",
    dmBody: "You unlocked VIP pricing! Use code SAVE25 at checkout within the next 24 hours:",
    dmLink: "store.yourbrand.com/vip-offer",
  },
}

function InteractiveHeroDemo() {
  const [selectedKey, setSelectedKey] = useState<string>("LINK")
  const [customInput, setCustomInput] = useState("")
  const [activeComment, setActiveComment] = useState(DEMO_SCENARIOS.LINK.comment)
  const [stage, setStage] = useState<1 | 2 | 3>(3)
  const [followGateEnabled, setFollowGateEnabled] = useState(false)
  const [gateUnlocked, setGateUnlocked] = useState(false)
  const [userInteracted, setUserInteracted] = useState(false)

  const scenario = DEMO_SCENARIOS[selectedKey] || DEMO_SCENARIOS.LINK

  useEffect(() => {
    if (userInteracted) return
    const keys = Object.keys(DEMO_SCENARIOS)
    let idx = 0
    const timer = setInterval(() => {
      idx = (idx + 1) % keys.length
      const nextKey = keys[idx]
      setSelectedKey(nextKey)
      setActiveComment(DEMO_SCENARIOS[nextKey].comment)
      setGateUnlocked(false)
      setStage(1)
      setTimeout(() => setStage(2), 450)
      setTimeout(() => setStage(3), 950)
    }, 5200)
    return () => clearInterval(timer)
  }, [userInteracted])

  function triggerKeyword(key: string, customText?: string) {
    setUserInteracted(true)
    const matchedKey = DEMO_SCENARIOS[key] ? key : "LINK"
    setSelectedKey(matchedKey)
    setActiveComment(customText || DEMO_SCENARIOS[matchedKey].comment)
    setGateUnlocked(false)
    setStage(1)
    setTimeout(() => setStage(2), 360)
    setTimeout(() => setStage(3), 800)
  }

  function handleCustomSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = customInput.trim()
    if (!trimmed) return
    const upper = trimmed.toUpperCase()
    const matched = Object.keys(DEMO_SCENARIOS).find(k => upper.includes(k)) || "LINK"
    triggerKeyword(matched, trimmed)
    setCustomInput("")
  }

  return (
    <div className="w-full max-w-[560px] mx-auto lg:mx-0">
      <div className="rounded-xl border border-border bg-card shadow-[0_12px_40px_-12px_rgba(0,0,0,0.12)] dark:shadow-[0_12px_40px_-12px_rgba(0,0,0,0.65)] overflow-hidden">
        {/* Simulator Top Bar */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-secondary/50">
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-zinc-300 dark:bg-zinc-700" />
            <span className="size-2 rounded-full bg-zinc-300 dark:bg-zinc-700" />
            <span className="size-2 rounded-full bg-zinc-300 dark:bg-zinc-700" />
            <span className="ml-2 text-[11px] font-mono text-muted-foreground">live-automation-preview</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setUserInteracted(true)
              setFollowGateEnabled(v => !v)
              setGateUnlocked(false)
            }}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[10px] font-semibold border transition-colors cursor-pointer ${
              followGateEnabled
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-background text-muted-foreground border-border hover:text-foreground"
            }`}
          >
            <Shield className="size-3" />
            Follower Gate: {followGateEnabled ? "ON" : "OFF"}
          </button>
        </div>

        {/* Two-panel product view */}
        <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-border">
          {/* Left: Reel Comment Feed */}
          <div className="p-4 flex flex-col justify-between bg-background/50">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="size-7 rounded-full bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 flex items-center justify-center text-[10px] font-bold">
                    Y
                  </div>
                  <div>
                    <p className="text-xs font-semibold leading-none">@your_brand</p>
                    <p className="text-[10px] font-mono text-muted-foreground mt-0.5">Trigger: {scenario.keyword}</p>
                  </div>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-border bg-card text-muted-foreground">REEL</span>
              </div>

              {/* Crisp Dark Editorial Reel Card */}
              <div className="rounded-lg bg-zinc-900 text-zinc-50 border border-zinc-700/80 p-3.5 mb-3 relative">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">Rule Active</span>
                  <span className="inline-flex items-center gap-1 text-[10px] text-zinc-300 font-mono">
                    <Heart className="size-2.5 text-rose-500 fill-rose-500" /> 4.8K
                  </span>
                </div>
                <p className="text-xs font-medium leading-snug text-zinc-100">
                  Comment <span className="font-mono font-bold text-blue-400">&ldquo;{scenario.keyword}&rdquo;</span> below &amp; I&apos;ll DM it instantly
                </p>
              </div>

              {/* Live Comment + Public Reply */}
              <div className="space-y-2.5 min-h-[108px]">
                <div className="flex items-start gap-2 animate-fade-in">
                  <div className="size-6 rounded-full bg-zinc-200 dark:bg-zinc-800 text-foreground flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                    A
                  </div>
                  <div className="text-xs leading-snug">
                    <span className="font-semibold">@alex_creator</span>{" "}
                    <span className="text-foreground">{activeComment}</span>
                    <p className="text-[10px] text-muted-foreground mt-0.5">Just now</p>
                  </div>
                </div>

                {stage >= 2 && (
                  <div className="flex items-start gap-2 pl-6 animate-fade-in">
                    <div className="size-5 rounded-full bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 flex items-center justify-center text-[9px] font-bold shrink-0 mt-0.5">
                      Y
                    </div>
                    <div className="text-[11px] leading-snug rounded-lg bg-secondary px-2.5 py-1.5 border border-border">
                      <span className="font-semibold">@your_brand</span>{" "}
                      <span className="text-muted-foreground">{scenario.publicReply}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Interactive Controls */}
            <div className="pt-3 border-t border-border mt-3 space-y-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] text-muted-foreground font-mono mr-0.5">TEST:</span>
                {Object.keys(DEMO_SCENARIOS).map(k => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => triggerKeyword(k)}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border transition-colors cursor-pointer ${
                      selectedKey === k
                        ? "bg-zinc-950 text-white border-zinc-950 dark:bg-white dark:text-zinc-950 dark:border-white"
                        : "bg-card text-muted-foreground border-border hover:text-foreground"
                    }`}
                  >
                    {k}
                  </button>
                ))}
              </div>
              <form onSubmit={handleCustomSubmit} className="flex gap-1.5">
                <input
                  value={customInput}
                  onChange={e => setCustomInput(e.target.value)}
                  placeholder="Type LINK, GUIDE, or DISCOUNT..."
                  className="flex-1 h-8 rounded-md border border-input bg-background px-2.5 text-[11px] focus:outline-none focus:ring-1 focus:ring-ring"
                />
                <button
                  type="submit"
                  className="h-8 px-2.5 rounded-md bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-[11px] font-semibold hover:opacity-90 transition-opacity cursor-pointer shrink-0"
                  aria-label="Send demo comment"
                >
                  <Send className="size-3.5" />
                </button>
              </form>
            </div>
          </div>

          {/* Right: Instagram DM Inbox Preview */}
          <div className="p-4 flex flex-col justify-between bg-card">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <div className="flex items-center gap-2">
                  <div className="size-7 rounded-full bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 flex items-center justify-center text-[10px] font-bold">
                    Y
                  </div>
                  <div>
                    <p className="text-xs font-semibold leading-none">Instagram DM</p>
                    <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium mt-0.5 flex items-center gap-1">
                      <span className="size-1.5 rounded-full bg-emerald-500" />
                      Connected
                    </p>
                  </div>
                </div>
                <span className="text-[10px] text-muted-foreground font-mono bg-secondary px-1.5 py-0.5 rounded">1.4s</span>
              </div>

              <div className="mt-3.5 space-y-2.5 min-h-[215px]">
                <div className="flex justify-end">
                  <div className="max-w-[88%] rounded-xl rounded-br-sm bg-secondary border border-border px-3 py-2 text-[11px] text-muted-foreground">
                    Commented &ldquo;{activeComment}&rdquo;
                  </div>
                </div>

                {stage >= 3 ? (
                  followGateEnabled && !gateUnlocked ? (
                    <div className="flex justify-start animate-fade-in">
                      <div className="w-full rounded-xl rounded-bl-sm border border-border bg-secondary/40 p-3 space-y-2">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                          <Lock className="size-3.5 text-blue-600 dark:text-blue-400" />
                          One quick step 🔒
                        </div>
                        <p className="text-[11px] text-muted-foreground leading-snug">
                          Follow @your_brand, then tap below to unlock your link:
                        </p>
                        <div className="grid grid-cols-2 gap-1.5 pt-1">
                          <span className="h-7 rounded-md border border-border bg-background flex items-center justify-center text-[10px] font-medium">
                            Follow
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setUserInteracted(true)
                              setGateUnlocked(true)
                            }}
                            className="h-7 rounded-md bg-blue-600 text-white flex items-center justify-center text-[10px] font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
                          >
                            I Followed! ✅
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex justify-start animate-fade-in">
                      <div className="w-full rounded-xl rounded-bl-sm bg-blue-600 text-white p-3 space-y-2">
                        {followGateEnabled && gateUnlocked && (
                          <p className="text-[10px] font-semibold bg-white/15 rounded px-2 py-0.5 w-fit">
                            🎉 Thanks for following!
                          </p>
                        )}
                        <p className="text-xs font-semibold">{scenario.dmTitle}</p>
                        <p className="text-[11px] text-blue-50 leading-relaxed">
                          {scenario.dmBody}
                        </p>
                        <div className="rounded-md bg-white/15 px-2.5 py-1.5 text-[11px] font-mono flex items-center justify-between">
                          <span className="truncate">{scenario.dmLink}</span>
                          <ArrowRight className="size-3 shrink-0 ml-1" />
                        </div>
                      </div>
                    </div>
                  )
                ) : (
                  <div className="flex justify-start">
                    <div className="rounded-xl rounded-bl-sm bg-secondary border border-border px-3 py-2 text-[11px] text-muted-foreground flex items-center gap-1.5">
                      <span className="size-1.5 rounded-full bg-zinc-500 animate-bounce" />
                      <span className="size-1.5 rounded-full bg-zinc-500 animate-bounce [animation-delay:0.15s]" />
                      <span className="size-1.5 rounded-full bg-zinc-500 animate-bounce [animation-delay:0.3s]" />
                      <span className="ml-1 font-mono text-[10px]">dispatching...</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2.5 border-t border-border flex items-center justify-between text-[10px] font-mono text-muted-foreground">
              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                <ShieldCheck className="size-3" /> Meta Graph API v24
              </span>
              <span>800ms jitter</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─────────────── FAQ Item ─────────────── */
function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden transition-colors hover:border-zinc-300 dark:hover:border-zinc-700">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-secondary/40 transition-colors cursor-pointer"
      >
        <span className="text-sm font-semibold pr-4">{q}</span>
        <ChevronDown className={`size-4 shrink-0 text-muted-foreground transition-transform duration-200 ${open ? "rotate-180 text-foreground" : ""}`} />
      </button>
      {open && <div className="px-5 pb-4 text-sm text-muted-foreground leading-relaxed border-t border-border/60 pt-3">{a}</div>}
    </div>
  )
}

/* ─────────────── MAIN PAGE ─────────────── */
export default function LandingPage() {
  const { resolvedTheme, setTheme } = useTheme()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [billingInterval, setBillingInterval] = useState<"monthly" | "yearly">("yearly")

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark")
  }

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <FAQPageSchema />
      <SoftwareApplicationSchema />
      <HowToAutomateInstagramDmSchema />

      {/* ━━━━━ Navbar ━━━━━ */}
      <nav className="fixed top-0 inset-x-0 z-50 glass border-b border-border">
        <div className="mx-auto max-w-7xl flex items-center justify-between px-5 sm:px-6 h-16">
          <Link href="/" className="flex items-center gap-2.5">
            <Logo className="size-7" />
            <span className="text-base font-bold tracking-tight">GiveReply</span>
          </Link>

          <div className="hidden md:flex items-center gap-7 text-sm font-medium text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-foreground transition-colors">How It Works</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
            <Link href="/tools/instagram-dm-script-generator" className="hover:text-foreground transition-colors">Free Script Tool</Link>
            <Link href="/compare/manychat" className="hover:text-foreground transition-colors">Compare</Link>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="size-9 rounded-lg border border-border bg-card flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
              aria-label="Toggle theme"
            >
              {resolvedTheme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
            <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors hidden sm:inline px-2.5">
              Log in
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 text-sm font-semibold transition-colors"
            >
              Start Free <ArrowRight className="size-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(v => !v)}
              className="md:hidden size-9 rounded-lg border border-border bg-card flex items-center justify-center text-muted-foreground hover:text-foreground"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border bg-background/95 backdrop-blur-xl px-5 py-4 space-y-3 text-sm font-medium">
            <a href="#features" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-muted-foreground hover:text-foreground">Features</a>
            <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-muted-foreground hover:text-foreground">How It Works</a>
            <a href="#pricing" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-muted-foreground hover:text-foreground">Pricing</a>
            <Link href="/tools/instagram-dm-script-generator" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-muted-foreground hover:text-foreground">Free Script Tool</Link>
            <Link href="/compare/manychat" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-muted-foreground hover:text-foreground">Compare ManyChat</Link>
            <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-foreground font-semibold">Log in →</Link>
          </div>
        )}
      </nav>

      {/* ━━━━━ Hero ━━━━━ */}
      <section className="relative pt-28 pb-20 lg:pt-36 lg:pb-24 overflow-hidden">
        <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_top,black_50%,transparent_85%)]" />

        <div className="relative mx-auto max-w-7xl px-5 sm:px-6">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground mb-6">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                <span>Official Meta Graph API • Built for Creators &amp; Brands</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight leading-[1.06] text-foreground">
                Turn every Reel comment into an instant{" "}
                <span className="text-blue-600 dark:text-blue-400">DM &amp; lead.</span>
              </h1>

              <p className="mt-5 text-base sm:text-lg text-muted-foreground leading-relaxed max-w-xl">
                Automatically reply to Instagram comments and deliver links, lead magnets, and discount codes in DMs within seconds—with Follower Gates and flat-rate pricing.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-lg bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 font-semibold text-sm transition-colors"
                >
                  Start Free — 1,000 DMs/mo <ArrowRight className="size-4" />
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg border border-border bg-card text-sm font-semibold hover:bg-secondary transition-colors"
                >
                  <Eye className="size-4 text-muted-foreground" /> See How It Works
                </a>
              </div>

              {/* Clean Technical Spec Strip */}
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="size-3.5 text-emerald-600 dark:text-emerald-400" /> Official Meta API
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="size-3.5 text-emerald-600 dark:text-emerald-400" /> Ban-Safe Jitter Delays
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="size-3.5 text-blue-600 dark:text-blue-400" /> No Card Required
                </span>
              </div>
            </div>

            {/* Right Interactive Simulator */}
            <div className="lg:col-span-6">
              <InteractiveHeroDemo />
            </div>
          </div>
        </div>
      </section>

      {/* ━━━━━ Factual Metrics & Specs Strip ━━━━━ */}
      <section className="border-y border-border bg-card">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-border">
            {[
              { value: "1,000", label: "Free DMs every month", sub: "No credit card required" },
              { value: "$5/mo", label: "Flat-rate Unlimited Pro", sub: "$4/mo billed yearly ($48/yr)" },
              { value: "2–5 sec", label: "Real-time webhook delivery", sub: "Edge + QStash queue" },
              { value: "100%", label: "Official Meta Graph API", sub: "Organic jitter & opt-out safe" },
            ].map(stat => (
              <div key={stat.label} className="py-7 px-4 lg:px-6 space-y-1">
                <p className="text-2xl sm:text-3xl font-extrabold tracking-tight font-mono text-foreground">{stat.value}</p>
                <p className="text-sm font-semibold text-foreground">{stat.label}</p>
                <p className="text-xs text-muted-foreground">{stat.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ━━━━━ Bento Grid Features ━━━━━ */}
      <section id="features" className="py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400 font-semibold mb-2">
              Capabilities
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Everything required to convert Instagram comments into pipeline
            </h2>
            <p className="mt-3 text-muted-foreground text-base">
              Built specifically for Reels, posts, and DM keywords—without bloated flowcharts or escalating contact taxes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
            {/* Bento 1 (Large): Comment -> DM + Public Reply */}
            <div className="md:col-span-4 rounded-xl border border-border bg-card p-6 sm:p-7 flex flex-col justify-between hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="size-9 rounded-lg border border-border bg-secondary flex items-center justify-center text-foreground">
                    <MessageSquare className="size-4" />
                  </div>
                  <Link href="/features/comment-to-dm" className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1">
                    Explore Comment-to-DM <ArrowRight className="size-3" />
                  </Link>
                </div>
                <h3 className="text-lg font-bold tracking-tight">Comment → DM + Auto Public Reply</h3>
                <p className="mt-1.5 text-sm text-muted-foreground max-w-xl leading-relaxed">
                  Trigger on specific keywords or any comment—across all posts or one specific Reel. GiveReply posts a varied public reply and delivers your link straight to their inbox.
                </p>
              </div>

              <div className="mt-6 grid sm:grid-cols-3 gap-3">
                {[
                  { step: "01 / TRIGGER", title: 'Keyword: "GUIDE"', detail: "Word-boundary or any-comment" },
                  { step: "02 / REPLY", title: '"Sent! Check DMs ✨"', detail: "18+ varied public replies" },
                  { step: "03 / DISPATCH", title: "Private DM Sent", detail: "Direct link via Graph API" },
                ].map(item => (
                  <div key={item.step} className="rounded-lg border border-border bg-background p-3.5">
                    <span className="text-[10px] font-mono font-semibold text-blue-600 dark:text-blue-400">{item.step}</span>
                    <p className="text-xs font-semibold mt-1">{item.title}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Bento 2: Follower Gate */}
            <div className="md:col-span-2 rounded-xl border border-border bg-card p-6 flex flex-col justify-between hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="size-9 rounded-lg border border-border bg-secondary flex items-center justify-center text-foreground">
                    <Shield className="size-4" />
                  </div>
                  <span className="inline-flex items-center gap-1 rounded border border-border bg-secondary px-2 py-0.5 text-[10px] font-mono font-semibold text-foreground">
                    <Crown className="size-3 text-blue-600 dark:text-blue-400" /> PRO
                  </span>
                </div>
                <h3 className="text-lg font-bold tracking-tight">Follower Gate</h3>
                <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
                  Require users to follow before unlocking your link. Turn Reel reach into followers automatically.
                </p>
              </div>
              <div className="mt-5 rounded-lg border border-border bg-background p-3 space-y-2">
                <p className="text-[11px] font-semibold flex items-center gap-1.5">
                  <Lock className="size-3 text-blue-600 dark:text-blue-400" /> Follow @your_brand to unlock
                </p>
                <div className="flex gap-1.5">
                  <span className="flex-1 text-center py-1 rounded border border-border bg-card text-[10px] font-medium">Follow</span>
                  <span className="flex-1 text-center py-1 rounded bg-blue-600 text-white text-[10px] font-semibold">I Followed! ✅</span>
                </div>
              </div>
              <Link href="/features/follower-gate" className="mt-4 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1">
                See Follower Gate <ArrowRight className="size-3" />
              </Link>
            </div>

            {/* Bento 3: Follow-Up Messages */}
            <div className="md:col-span-2 rounded-xl border border-border bg-card p-6 flex flex-col justify-between hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="size-9 rounded-lg border border-border bg-secondary flex items-center justify-center text-foreground">
                    <Clock className="size-4" />
                  </div>
                  <span className="inline-flex items-center gap-1 rounded border border-border bg-secondary px-2 py-0.5 text-[10px] font-mono font-semibold text-foreground">
                    <Crown className="size-3 text-blue-600 dark:text-blue-400" /> PRO
                  </span>
                </div>
                <h3 className="text-lg font-bold tracking-tight">Follow-Up Sequences</h3>
                <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
                  Schedule delayed follow-up DMs (30m to 48h later) via Upstash QStash with strict deduplication.
                </p>
              </div>
              <div className="mt-5 space-y-2">
                {[
                  { time: "00:00", text: "Initial guide & link sent" },
                  { time: "+01:00", text: "Quick check-in reminder" },
                  { time: "+24:00", text: "Offer follow-up message" },
                ].map(step => (
                  <div key={step.time} className="flex items-center gap-2.5 text-xs rounded-md bg-background px-3 py-2 border border-border">
                    <span className="font-mono text-[10px] font-bold text-blue-600 dark:text-blue-400 w-11 shrink-0">{step.time}</span>
                    <span className="text-muted-foreground truncate">{step.text}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bento 4: Contact CRM */}
            <div className="md:col-span-2 rounded-xl border border-border bg-card p-6 flex flex-col justify-between hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
              <div>
                <div className="size-9 rounded-lg border border-border bg-secondary flex items-center justify-center text-foreground mb-4">
                  <Users className="size-4" />
                </div>
                <h3 className="text-lg font-bold tracking-tight">Lead &amp; Contact CRM</h3>
                <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
                  Auto-collect Instagram handles, follower status, interactions, and emails extracted from DMs—export to CSV anytime.
                </p>
              </div>
              <div className="mt-5 rounded-lg border border-border bg-background p-3 space-y-2">
                {[
                  { handle: "@maya.creates", tag: "Follower", cls: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10" },
                  { handle: "@rohan_fit", tag: "Lead", cls: "text-blue-600 dark:text-blue-400 bg-blue-500/10" },
                ].map(row => (
                  <div key={row.handle} className="flex items-center justify-between text-xs">
                    <span className="font-mono">{row.handle}</span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${row.cls}`}>{row.tag}</span>
                  </div>
                ))}
                <div className="pt-1.5 border-t border-border flex items-center justify-between text-[10px] text-muted-foreground">
                  <span>Auto-synced</span>
                  <span className="inline-flex items-center gap-1 font-medium text-foreground"><Download className="size-3" /> CSV Export</span>
                </div>
              </div>
            </div>

            {/* Bento 5: Rate-Safe Delivery */}
            <div className="md:col-span-2 rounded-xl border border-border bg-card p-6 flex flex-col justify-between hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
              <div>
                <div className="size-9 rounded-lg border border-border bg-secondary flex items-center justify-center text-foreground mb-4">
                  <ShieldCheck className="size-4" />
                </div>
                <h3 className="text-lg font-bold tracking-tight">Rate-Safe Queueing</h3>
                <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
                  Organic jitter delays, Redis sliding-window rate limits, loop guards, and STOP/START opt-out compliance.
                </p>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-2 text-[11px]">
                <div className="rounded-md bg-background p-2.5 border border-border">
                  <p className="font-mono font-bold text-foreground">800–1800ms</p>
                  <p className="text-muted-foreground text-[10px]">Organic jitter</p>
                </div>
                <div className="rounded-md bg-background p-2.5 border border-border">
                  <p className="font-mono font-bold text-foreground">STOP / START</p>
                  <p className="text-muted-foreground text-[10px]">Meta opt-out</p>
                </div>
              </div>
            </div>

            {/* Bento 6 (Full-Width Strip): Free DM Script Generator */}
            <div className="md:col-span-6 rounded-xl border border-border bg-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start sm:items-center gap-4">
                <div className="size-10 rounded-lg bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 flex items-center justify-center shrink-0">
                  <Wand2 className="size-4" />
                </div>
                <div>
                  <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    Free Tool • No Sign-Up Required
                  </span>
                  <h3 className="text-base sm:text-lg font-bold">Instagram DM Script Generator</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    Generate high-converting DM templates for lead magnets, product launches, and Reel giveaways in seconds.
                  </p>
                </div>
              </div>
              <Link
                href="/tools/instagram-dm-script-generator"
                className="shrink-0 inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-border bg-background text-sm font-semibold hover:bg-secondary transition-colors w-fit"
              >
                Open Script Generator <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ━━━━━ Before vs After Workflow Comparison ━━━━━ */}
      <section className="py-20 bg-card border-y border-border">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400 font-semibold mb-2">
              Why Comment-to-DM Wins
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Stop losing traffic to &ldquo;Link in Bio&rdquo; drop-off</h2>
            <p className="mt-3 text-muted-foreground text-sm sm:text-base">
              Keep viewers inside Instagram where intent is highest—while comment velocity boosts Reel reach.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Old Way */}
            <div className="rounded-xl border border-border bg-background p-6 sm:p-8">
              <div className="inline-flex items-center gap-1.5 rounded border border-border bg-secondary px-2.5 py-1 text-xs font-mono font-semibold text-muted-foreground mb-4">
                <XCircle className="size-3.5 text-destructive" /> OLD WAY: BIO LINKS &amp; MANUAL DMS
              </div>
              <h3 className="text-lg font-bold mb-4">5 steps of friction = lost clicks</h3>
              <ul className="space-y-3 text-sm text-muted-foreground">
                {[
                  "Viewer stops scrolling and leaves your Reel",
                  "Hunts for your profile and taps the bio link",
                  "Gets lost scrolling 10 unrelated links on Linktree",
                  "Or you manually copy-paste DMs until rate-limited",
                  "Zero automated follow-ups or follower verification",
                ].map(item => (
                  <li key={item} className="flex items-start gap-2.5">
                    <XCircle className="size-4 text-destructive/75 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* GiveReply Way */}
            <div className="rounded-xl border-2 border-zinc-950 dark:border-zinc-100 bg-background p-6 sm:p-8">
              <div className="inline-flex items-center gap-1.5 rounded bg-blue-600 text-white px-2.5 py-1 text-xs font-mono font-semibold mb-4">
                <CheckCircle2 className="size-3.5" /> GIVEREPLY: AUTOPILOT FLOW
              </div>
              <h3 className="text-lg font-bold mb-4">1 comment → instant DM in 2 seconds</h3>
              <ul className="space-y-3 text-sm text-foreground">
                {[
                  "Viewer comments your keyword right on the Reel (boosting reach)",
                  "GiveReply posts a natural public reply automatically",
                  "Optional Follower Gate turns commenters into followers first",
                  "Direct link drops straight into their Instagram DM inbox",
                  "Leads save to your CRM & receive timed follow-ups on autopilot",
                ].map(item => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 pt-5 border-t border-border flex flex-wrap gap-5 text-xs font-semibold">
                <Link href="/compare/linktree" className="text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1">
                  GiveReply vs Linktree <ArrowRight className="size-3" />
                </Link>
                <Link href="/compare/manychat" className="text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1">
                  GiveReply vs ManyChat <ArrowRight className="size-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ━━━━━ How It Works ━━━━━ */}
      <section id="how-it-works" className="py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <div className="max-w-2xl mb-14">
            <p className="text-xs font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400 font-semibold mb-2">
              2-Minute Setup
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">How GiveReply Works</h2>
            <p className="mt-3 text-muted-foreground">
              Go from sign-up to automated Reel DMs in three steps—no complex flow builders or coding required.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {[
              { step: "01", icon: UserPlus, title: "Connect Instagram", desc: "Link your Instagram Business or Creator account via official Meta Business OAuth in under 30 seconds." },
              { step: "02", icon: Zap, title: "Set Keyword or Any Comment", desc: "Pick a specific post or all posts, choose your trigger keyword (e.g., \"LINK\"), and preview your DM live." },
              { step: "03", icon: Send, title: "Deliver DMs on Autopilot", desc: "GiveReply replies publicly to the comment, sends the DM instantly, and captures every lead in your CRM." },
            ].map(item => (
              <div key={item.step} className="rounded-xl border border-border bg-card p-7 relative hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
                <span className="font-mono text-xs font-bold text-muted-foreground">STEP {item.step}</span>
                <div className="size-10 rounded-lg border border-border bg-secondary flex items-center justify-center my-4 text-foreground">
                  <item.icon className="size-5" />
                </div>
                <h3 className="text-lg font-bold mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          {/* Built For Audience Grid */}
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: Sparkles, title: "Content Creators", badge: "Monetize", desc: "Deliver templates, freebies, YouTube links, and affiliate picks straight from Reels." },
              { icon: GraduationCap, title: "Coaches & Educators", badge: "Book Calls", desc: "Send lead magnets, course previews, and calendar links while viewers are engaged." },
              { icon: ShoppingBag, title: "E-Commerce & DTC", badge: "Convert", desc: "Drop discount codes and product checkout links right when buyer intent peaks." },
              { icon: Briefcase, title: "Agencies & Brands", badge: "Flat Rate", desc: "Manage multiple Instagram accounts with predictable flat-rate billing." },
            ].map(audience => (
              <div key={audience.title} className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="size-8 rounded-md border border-border bg-secondary flex items-center justify-center text-foreground">
                    <audience.icon className="size-4" />
                  </div>
                  <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded border border-border text-muted-foreground">
                    {audience.badge}
                  </span>
                </div>
                <h3 className="font-semibold text-sm mb-1">{audience.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{audience.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ━━━━━ Pricing ━━━━━ */}
      <section id="pricing" className="py-20 lg:py-28 bg-card border-t border-border">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <div className="text-center mb-10">
            <p className="text-xs font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400 font-semibold mb-2">
              Simple Global Pricing (USD)
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Start free. No per-contact taxes.</h2>
            <p className="mt-3 text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
              Unlike tools that hike your bill as your audience grows, GiveReply Pro stays a flat $5/month — or $4/month billed annually.
            </p>

            {/* Billing Cycle Switcher */}
            <div className="mt-8 inline-flex flex-col items-center gap-2.5">
              <div
                role="tablist"
                aria-label="Billing interval"
                className="inline-flex items-center rounded-full border border-border bg-background p-1 shadow-xs"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={billingInterval === "monthly"}
                  onClick={() => setBillingInterval("monthly")}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    billingInterval === "monthly"
                      ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={billingInterval === "yearly"}
                  onClick={() => setBillingInterval("yearly")}
                  className={`inline-flex items-center gap-2 pl-4 pr-2.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    billingInterval === "yearly"
                      ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span>Yearly</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-mono font-bold ${
                      billingInterval === "yearly"
                        ? "bg-emerald-500 text-zinc-950"
                        : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                    }`}
                  >
                    Save 20%
                  </span>
                </button>
              </div>
              <p className="text-[11px] font-mono text-muted-foreground">
                Save $12/year with annual billing • Compare at $15–$145+/mo on ManyChat
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {/* Free Plan */}
            <div className="rounded-xl border border-border p-7 sm:p-8 bg-background flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold">Free</h3>
                <p className="text-sm text-muted-foreground mt-1">Everything to launch your first automation</p>
                <div className="mt-6 flex items-baseline gap-1.5">
                  <span className="text-4xl font-extrabold font-mono tracking-tight">$0</span>
                  <span className="text-muted-foreground text-sm">/month</span>
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground">Free forever • No credit card required</p>
                <ul className="mt-7 space-y-3">
                  {[
                    "1 Instagram Account",
                    "1,000 DMs per month",
                    "Comment → DM Automation",
                    "DM Keyword Triggers",
                    "Contact CRM & CSV Export",
                    "Real-Time Dashboard Analytics",
                  ].map(item => (
                    <li key={item} className="flex items-start gap-3 text-sm">
                      <Check className="size-4 text-foreground mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href="/signup"
                className="mt-8 w-full inline-flex items-center justify-center h-11 rounded-lg border border-border bg-card text-sm font-semibold hover:bg-secondary transition-colors"
              >
                Get Started Free
              </Link>
            </div>

            {/* Pro Plan */}
            <div className="rounded-xl border-2 border-zinc-950 dark:border-zinc-100 p-7 sm:p-8 bg-background relative flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-bold">Pro</h3>
                  <div className="flex items-center gap-1.5">
                    {billingInterval === "yearly" && (
                      <span className="rounded bg-emerald-500/15 border border-emerald-500/25 px-2 py-0.5 text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-400">
                        20% OFF
                      </span>
                    )}
                    <span className="rounded bg-blue-600 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-white">
                      UNLIMITED DMS
                    </span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mt-1">For global creators &amp; brands scaling Reels</p>

                <div className="mt-6 flex items-baseline gap-2">
                  {billingInterval === "yearly" ? (
                    <>
                      <span className="text-xl font-mono text-muted-foreground line-through">$5</span>
                      <span className="text-4xl font-extrabold font-mono tracking-tight">$4</span>
                      <span className="text-muted-foreground text-sm">/month</span>
                    </>
                  ) : (
                    <>
                      <span className="text-4xl font-extrabold font-mono tracking-tight">$5</span>
                      <span className="text-muted-foreground text-sm">/month</span>
                    </>
                  )}
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  {billingInterval === "yearly" ? (
                    <>
                      Billed <span className="font-semibold text-foreground">$48/year</span> • Save $12 annually
                    </>
                  ) : (
                    <>
                      Billed monthly •{" "}
                      <button
                        type="button"
                        onClick={() => setBillingInterval("yearly")}
                        className="text-blue-600 dark:text-blue-400 font-medium hover:underline cursor-pointer"
                      >
                        Switch to yearly for $4/mo
                      </button>
                    </>
                  )}
                </p>

                <ul className="mt-7 space-y-3">
                  {[
                    "2 Instagram Accounts",
                    "Unlimited DMs per month",
                    "Everything in Free",
                    "Follower Gate — require follow before DM",
                    "Follow-Up Messages — automated sequences",
                    "Priority Support",
                    "No GiveReply branding",
                  ].map(item => (
                    <li key={item} className="flex items-start gap-3 text-sm">
                      <Check className="size-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 space-y-2.5">
                <Link
                  href="/signup"
                  className="w-full inline-flex items-center justify-center h-11 rounded-lg bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 text-sm font-semibold transition-colors"
                >
                  {billingInterval === "yearly" ? "Start Pro Yearly — $48/yr" : "Start Pro Monthly — $5/mo"}{" "}
                  <ArrowRight className="size-4 ml-1.5" />
                </Link>
                <p className="text-center text-[11px] text-muted-foreground">
                  Cancel anytime • Cards, Apple Pay &amp; Google Pay via Dodo Payments
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ━━━━━ FAQ ━━━━━ */}
      <section id="faq" className="py-20 lg:py-28 border-t border-border">
        <div className="mx-auto max-w-3xl px-5 sm:px-6">
          <div className="mb-10">
            <p className="text-xs font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400 font-semibold mb-2">FAQ</p>
            <h2 className="text-3xl font-bold tracking-tight">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-3">
            <FaqItem q="Is GiveReply safe to use with my Instagram account?" a="Yes! GiveReply uses the official Instagram Graph API provided by Meta. We never use scraping, browser automation, or passwords. Messages use organic jitter delays and honor STOP/START opt-outs." />
            <FaqItem q="How does the comment-to-DM automation work?" a="You create an automation with a keyword (e.g., 'LINK') or set it to trigger on any comment. When someone comments on your post or Reel, Instagram notifies our webhook and GiveReply sends a public reply plus an instant DM in 2–5 seconds." />
            <FaqItem q="What is the Follower Gate?" a="Follower Gate is a Pro feature that checks if the commenter follows your account before delivering your link. If they don't, they get a 'Follow to unlock' card and receive your link once they follow and tap 'I Followed!' or reply DONE." />
            <FaqItem q="What are Follow-Up Messages?" a="Follow-up messages are timed automated DMs sent after the initial reply (from 30 minutes up to 48 hours later) via Upstash QStash—ideal for reminding leads about your offer or calendar link." />
            <FaqItem q="Do I need a Business or Creator account?" a="Yes, you need either an Instagram Business or Creator account. This is required by Meta to use the official Instagram Graph API." />
            <FaqItem q="Can I cancel anytime?" a="Yes. You can cancel your Pro subscription anytime, and you keep Pro features until the end of your current billing period." />
            <FaqItem q="What payment methods do you accept?" a="Subscriptions are processed securely in USD via Dodo Payments, accepting major credit and debit cards (Visa, Mastercard, Amex), Apple Pay, Google Pay, and supported local payment methods worldwide." />
          </div>
        </div>
      </section>

      {/* ━━━━━ CTA ━━━━━ */}
      <section className="py-20 lg:py-24 border-t border-border bg-card">
        <div className="mx-auto max-w-4xl px-5 sm:px-6">
          <div className="rounded-xl border border-border bg-background p-8 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Ready to automate your Instagram DMs?
              </h2>
              <p className="mt-2 text-sm sm:text-base text-muted-foreground max-w-lg">
                Start with 1,000 free DMs/month. Connect your Instagram account in 30 seconds.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Link
                href="/signup"
                className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-lg bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 font-semibold text-sm transition-colors"
              >
                Get Started Free <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/tools/instagram-dm-script-generator"
                className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg border border-border bg-card text-sm font-semibold hover:bg-secondary transition-colors"
              >
                Script Generator
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ━━━━━ Footer ━━━━━ */}
      <footer className="border-t border-border py-14 bg-background">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            <div className="col-span-2">
              <div className="flex items-center gap-2.5 mb-4">
                <Logo className="size-7" />
                <span className="text-base font-bold">GiveReply</span>
              </div>
              <p className="text-sm text-muted-foreground max-w-sm leading-relaxed mb-4">
                Simple, reliable Instagram DM automation for creators and businesses. Turn comments into conversations on autopilot.
              </p>
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded border border-border bg-card text-xs font-mono text-muted-foreground">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                Official Meta Graph API
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold mb-4">Features</h4>
              <ul className="space-y-2.5 text-sm text-muted-foreground">
                <li><Link href="/features/comment-to-dm" className="hover:text-foreground transition-colors">Comment to DM</Link></li>
                <li><Link href="/features/follower-gate" className="hover:text-foreground transition-colors">Follower Gate</Link></li>
                <li><a href="#features" className="hover:text-foreground transition-colors">Follow-Up Messages</a></li>
                <li><a href="#pricing" className="hover:text-foreground transition-colors">Pricing (From $4/mo)</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold mb-4">Compare &amp; Tools</h4>
              <ul className="space-y-2.5 text-sm text-muted-foreground">
                <li><Link href="/compare/manychat" className="hover:text-foreground transition-colors">ManyChat Alternative</Link></li>
                <li><Link href="/compare/linktree" className="hover:text-foreground transition-colors">Linktree Alternative</Link></li>
                <li><Link href="/tools/instagram-dm-script-generator" className="hover:text-foreground transition-colors">DM Script Generator</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold mb-4">Legal</h4>
              <ul className="space-y-2.5 text-sm text-muted-foreground">
                <li><Link href="/terms" className="hover:text-foreground transition-colors">Terms &amp; Conditions</Link></li>
                <li><Link href="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</Link></li>
                <li><Link href="/refunds" className="hover:text-foreground transition-colors">Refund Policy</Link></li>
                <li><a href="mailto:admin@givereply.com" className="hover:text-foreground transition-colors">Contact Us</a></li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
            <p>© {new Date().getFullYear()} GiveReply. All rights reserved.</p>
            <p>Built for creators worldwide. Safe &amp; compliant with Meta policies.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
