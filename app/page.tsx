"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Logo } from "@/components/logo"
import {
  MessageSquare, Zap, Shield, Users, BarChart3, Crown, Check, ChevronDown,
  ChevronRight, ArrowRight, Sparkles, Send, Eye, UserPlus, Clock, Star,
  ShieldCheck, Lock, GraduationCap, ShoppingBag, Briefcase
} from "lucide-react"
import { FAQPageSchema } from "@/components/structured-data"



/* ─────────────── FAQ Item ─────────────── */
function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border border-border rounded-xl overflow-hidden transition-all">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between px-6 py-5 text-left hover:bg-secondary/50 transition-colors">
        <span className="text-sm font-medium pr-4">{q}</span>
        <ChevronDown className={`size-4 shrink-0 text-muted-foreground transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="px-6 pb-5 text-sm text-muted-foreground leading-relaxed">{a}</div>}
    </div>
  )
}

/* ─────────────── Phone Mockup ─────────────── */
function PhoneMockup() {
  const [step, setStep] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setStep(s => (s + 1) % 3), 3000)
    return () => clearInterval(timer)
  }, [])

  const messages = [
    { from: "user", text: '💬 "LINK" on your Reel' },
    { from: "bot", text: "Hey! 🎉 Thanks for your interest!" },
    { from: "bot", text: "Here's your free guide → bit.ly/guide" },
  ]

  return (
    <div className="phone-mockup animate-float">
      <div className="phone-notch" />
      <div className="p-4">
        {/* Header */}
        <div className="flex items-center gap-3 pb-3 border-b border-border">
          <div className="size-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500" />
          <div>
            <p className="text-xs font-semibold">your_brand</p>
            <p className="text-[10px] text-muted-foreground">Active now</p>
          </div>
        </div>
        {/* Messages */}
        <div className="mt-4 space-y-3">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"} transition-all duration-500 ${i <= step ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
            >
              <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[11px] leading-relaxed ${msg.from === "user"
                  ? "bg-primary text-primary-foreground rounded-br-md"
                  : "bg-secondary text-secondary-foreground rounded-bl-md"
                }`}>
                {msg.text}
              </div>
            </div>
          ))}
          {step >= 2 && (
            <div className="flex justify-start animate-fade-in">
              <div className="bg-secondary rounded-2xl rounded-bl-md px-3.5 py-2.5 text-[11px]">
                <span className="text-muted-foreground">Follow @your_brand to unlock ✅</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* ─────────────── MAIN PAGE ─────────────── */
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background overflow-hidden">
      <FAQPageSchema />
      {/* ━━━━━ Navbar ━━━━━ */}
      <nav className="fixed top-0 inset-x-0 z-50 glass border-b border-white/5">
        <div className="mx-auto max-w-7xl flex items-center justify-between px-6 h-16">
          <Link href="/" className="flex items-center gap-2">
            <Logo className="size-8" />
            <span className="text-lg font-bold tracking-tight">GiveReply</span>
          </Link>
          <div className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-foreground transition-colors">How It Works</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-foreground transition-colors">FAQ</a>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors hidden sm:inline">Log in</Link>
            <Link href="/signup" className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-all glow-primary-hover">
              Get Started Free <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </nav>

      {/* ━━━━━ Hero ━━━━━ */}
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-32 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 bg-grid opacity-50" />
        <div className="absolute top-20 left-1/4 w-[500px] h-[500px] bg-purple-600/15 rounded-full blur-[120px]" />
        <div className="absolute bottom-10 right-1/4 w-[400px] h-[400px] bg-pink-600/10 rounded-full blur-[100px]" />

        <div className="relative mx-auto max-w-7xl px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left: Copy */}
            <div className="stagger-children">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-medium text-primary mb-6">
                <Sparkles className="size-3.5" /> #1 Instagram DM Automation Platform
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
                Turn every{" "}
                <span className="gradient-text">comment</span>{" "}
                into a{" "}
                <span className="gradient-text">conversation</span>
              </h1>
              <p className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-xl">
                When someone comments a keyword on your Instagram post, GiveReply instantly sends them a DM with your link, offer, or follow-up — on autopilot. <span className="text-foreground font-medium">Free for 1,000 DMs/month.</span>
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <Link href="/signup" className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-all glow-primary animate-pulse-glow">
                  Start Free — No Card Required <ArrowRight className="size-4" />
                </Link>
                <a href="#how-it-works" className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl border border-border text-sm font-medium hover:bg-secondary transition-colors">
                  See How It Works <Eye className="size-4" />
                </a>
              </div>

              {/* Security & Compliance Badges */}
              <div className="mt-8 flex flex-wrap items-center gap-y-2.5 gap-x-3 text-xs text-muted-foreground">
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary/60 border border-border">
                  <ShieldCheck className="size-3.5 text-emerald-500" />
                  <span>Official Meta Graph API</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary/60 border border-border">
                  <Lock className="size-3.5 text-emerald-500" />
                  <span>100% Ban-Safe & Compliant</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary/60 border border-border">
                  <Check className="size-3.5 text-emerald-500" />
                  <span>No Password Required</span>
                </div>
              </div>
            </div>

            {/* Right: Phone Mockup */}
            <div className="flex justify-center lg:justify-end">
              <PhoneMockup />
            </div>
          </div>
        </div>
      </section>

      {/* ━━━━━ Built For Audience Bar ━━━━━ */}
      <section className="border-y border-border bg-card/40 backdrop-blur-sm relative">
        <div className="mx-auto max-w-7xl px-6 py-12">
          <div className="text-center mb-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Built for high-engagement Instagram accounts
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Sparkles,
                title: "Content Creators",
                badge: "Grow & Monetize",
                desc: "Send freebies, YouTube links, templates, and newsletter invites automatically from Reels.",
              },
              {
                icon: GraduationCap,
                title: "Coaches & Educators",
                badge: "Book & Educate",
                desc: "Deliver lead magnets, course previews, and discovery call calendar links on autopilot.",
              },
              {
                icon: ShoppingBag,
                title: "E-Commerce & DTC",
                badge: "Convert Comments",
                desc: "Instantly drop exclusive discount codes and product links right when buyer intent is highest.",
              },
              {
                icon: Briefcase,
                title: "Agencies & Teams",
                badge: "Scale Clients",
                desc: "Manage multiple client automations with zero manual DM handling and zero ban risk.",
              },
            ].map((audience) => (
              <div
                key={audience.title}
                className="rounded-xl border border-border/80 bg-background/50 p-5 hover:border-primary/40 hover:bg-card/60 transition-all group"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="size-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <audience.icon className="size-4" />
                  </div>
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">
                    {audience.badge}
                  </span>
                </div>
                <h3 className="font-semibold text-sm mb-1 text-foreground">{audience.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{audience.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ━━━━━ How It Works ━━━━━ */}
      <section id="how-it-works" className="py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-16 stagger-children">
            <p className="text-sm font-semibold text-primary mb-3">Simple Setup</p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">How GiveReply Works</h2>
            <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">Three simple steps to automate your Instagram DMs. No coding required.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 stagger-children">
            {[
              { step: "01", icon: UserPlus, title: "Connect Instagram", desc: "Link your Instagram Business or Creator account via secure Meta OAuth. Takes 30 seconds." },
              { step: "02", icon: Zap, title: "Create Automation", desc: "Set a keyword trigger (e.g., \"LINK\") and write the DM message you want to send automatically." },
              { step: "03", icon: Send, title: "Watch DMs Fly", desc: "When someone comments your keyword, they instantly get your DM. Track everything in real-time." },
            ].map((item) => (
              <div key={item.step} className="glass-card p-8 relative group">
                <span className="absolute top-6 right-6 text-5xl font-black text-muted-foreground/10 group-hover:text-primary/10 transition-colors">{item.step}</span>
                <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center mb-5">
                  <item.icon className="size-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ━━━━━ Features ━━━━━ */}
      <section id="features" className="py-24 lg:py-32 bg-card/30">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-primary mb-3">Powerful Features</p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Everything you need to grow on Instagram</h2>
            <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">From comment-to-DM automation to follower gates and follow-up messages — all in one platform.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
            {[
              { icon: MessageSquare, title: "Comment → DM Automation", desc: "When someone comments a keyword on your Post or Reel, they instantly receive a DM with your link or message.", free: true },
              { icon: Shield, title: "Follower Gate", desc: "Require users to follow your account before delivering the DM content. Grow your audience on autopilot.", free: false },
              { icon: Clock, title: "Follow-Up Messages", desc: "Send time-delayed follow-up DMs (1hr, 24hr later) to keep the conversation going and close more sales.", free: false },
              { icon: Users, title: "Contact CRM", desc: "Automatically build a CRM of everyone who interacts with your automations. Export to CSV anytime.", free: true },
              { icon: BarChart3, title: "Real-Time Analytics", desc: "Track DMs sent, link clicks, leads captured, and automation performance — all in a live dashboard.", free: true },
              { icon: Zap, title: "Rate-Safe Delivery", desc: "Smart queue system ensures your DMs are delivered safely within Instagram's rate limits. No account bans.", free: true },
            ].map((feature) => (
              <div key={feature.title} className="glass-card p-6 relative">
                {!feature.free && (
                  <span className="absolute top-4 right-4 inline-flex items-center gap-1 rounded-full bg-primary/10 border border-primary/20 px-2.5 py-0.5 text-[10px] font-semibold text-primary">
                    <Crown className="size-3" /> PRO
                  </span>
                )}
                <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <feature.icon className="size-5 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ━━━━━ Pricing ━━━━━ */}
      <section id="pricing" className="py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-primary mb-3">Simple Pricing</p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Start free. Scale when you&apos;re ready.</h2>
            <p className="mt-4 text-muted-foreground max-w-xl mx-auto">No hidden fees. No per-contact billing. Just simple, flat-rate pricing.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Free Plan */}
            <div className="rounded-2xl border border-border p-8 bg-card relative">
              <h3 className="text-lg font-semibold">Free</h3>
              <p className="text-sm text-muted-foreground mt-1">Perfect for getting started</p>
              <div className="mt-6">
                <span className="text-4xl font-bold">₹0</span>
                <span className="text-muted-foreground text-sm">/month</span>
              </div>
              <Link href="/signup" className="mt-6 w-full inline-flex items-center justify-center h-11 rounded-lg border border-border text-sm font-medium hover:bg-secondary transition-colors">
                Get Started Free
              </Link>
              <ul className="mt-8 space-y-3">
                {[
                  "1 Instagram Account",
                  "1,000 DMs per month",
                  "Comment → DM Automation",
                  "Contact CRM",
                  "Message Logs",
                  "Basic Analytics",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm">
                    <Check className="size-4 text-primary mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Pro Plan */}
            <div className="rounded-2xl border-2 border-primary p-8 bg-card relative glow-primary">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1 text-xs font-semibold text-primary-foreground">
                <Star className="size-3" /> MOST POPULAR
              </div>
              <h3 className="text-lg font-semibold">Pro</h3>
              <p className="text-sm text-muted-foreground mt-1">For serious creators & businesses</p>
              <div className="mt-6">
                <span className="text-4xl font-bold">₹299</span>
                <span className="text-muted-foreground text-sm">/month</span>
              </div>
              <Link href="/signup" className="mt-6 w-full inline-flex items-center justify-center h-11 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-all glow-primary-hover">
                Upgrade to Pro <ArrowRight className="size-4 ml-1" />
              </Link>
              <ul className="mt-8 space-y-3">
                {[
                  "2 Instagram Accounts",
                  "Unlimited DMs per month",
                  "Everything in Free",
                  "Follower Gate — require follow before DM",
                  "Follow-Up Messages — automated sequences",
                  "Priority Support",
                  "No GiveReply branding",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm">
                    <Check className="size-4 text-primary mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ━━━━━ FAQ ━━━━━ */}
      <section id="faq" className="py-24 lg:py-32 bg-card/30">
        <div className="mx-auto max-w-3xl px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-3">
            <FaqItem q="Is GiveReply safe to use with my Instagram account?" a="Yes! GiveReply uses the official Instagram Graph API provided by Meta. We never use scraping, browser automation, or any method that violates Instagram's terms. Your account is completely safe." />
            <FaqItem q="How does the comment-to-DM automation work?" a="You create an automation with a keyword (e.g., 'LINK'). When someone comments that keyword on your post or Reel, Instagram notifies our server via webhook, and we instantly send them a DM with your message. It takes about 2-5 seconds." />
            <FaqItem q="What is the Follower Gate?" a="The Follower Gate is a Pro feature that checks if the person commenting actually follows your account. If they don't, they'll receive a 'Follow to unlock' message first. Once they follow, the content is delivered automatically." />
            <FaqItem q="What are Follow-Up Messages?" a="Follow-up messages are automated DMs sent after the initial message — for example, 1 hour later or 24 hours later. This is perfect for nurturing leads, reminding them about your offer, or building a relationship." />
            <FaqItem q="Do I need a Business or Creator account?" a="Yes, you need either an Instagram Business or Creator account (both work). This is required by Meta to use the Instagram Graph API for messaging." />
            <FaqItem q="Can I cancel anytime?" a="Absolutely. You can cancel your Pro subscription anytime from your dashboard. You'll keep Pro features until the end of your billing period." />
            <FaqItem q="What payment methods do you accept?" a="We accept credit/debit cards, UPI, net banking, and digital wallets. All major payment methods are supported." />
          </div>
        </div>
      </section>

      {/* ━━━━━ CTA ━━━━━ */}
      <section className="py-24 lg:py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-600/20 rounded-full blur-[150px]" />
        <div className="relative mx-auto max-w-3xl px-6 text-center">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
            Ready to automate your <span className="gradient-text">Instagram DMs</span>?
          </h2>
          <p className="mt-6 text-lg text-muted-foreground max-w-xl mx-auto">
            Save hours every week with automated DM responses. Start free — upgrade when you&apos;re ready.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup" className="inline-flex items-center justify-center gap-2 h-12 px-8 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-all glow-primary animate-pulse-glow">
              Get Started Free <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ━━━━━ Footer ━━━━━ */}
      <footer className="border-t border-border py-14">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            <div className="col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <Logo className="size-8" />
                <span className="text-lg font-bold">GiveReply</span>
              </div>
              <p className="text-sm text-muted-foreground max-w-sm leading-relaxed mb-4">
                The simplest Instagram DM automation tool for creators and businesses. Turn comments into conversations — on autopilot.
              </p>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-xs text-muted-foreground">
                <span className="size-2 rounded-full bg-green-500 animate-pulse" />
                Official Meta Graph API Partner
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold mb-4">Features</h4>
              <ul className="space-y-2.5 text-sm text-muted-foreground">
                <li><Link href="/features/comment-to-dm" className="hover:text-foreground transition-colors">Comment to DM</Link></li>
                <li><Link href="/features/follower-gate" className="hover:text-foreground transition-colors">Follower Gate</Link></li>
                <li><a href="#features" className="hover:text-foreground transition-colors">Follow-Up Messages</a></li>
                <li><a href="#pricing" className="hover:text-foreground transition-colors">Pricing (₹299/mo)</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold mb-4">Compare</h4>
              <ul className="space-y-2.5 text-sm text-muted-foreground">
                <li><Link href="/compare/manychat" className="hover:text-foreground transition-colors">ManyChat Alternative</Link></li>
                <li><Link href="/compare/linktree" className="hover:text-foreground transition-colors">Linktree Alternative</Link></li>
                <li><Link href="/tools/instagram-dm-script-generator" className="hover:text-foreground transition-colors">DM Script Generator</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold mb-4">Legal</h4>
              <ul className="space-y-2.5 text-sm text-muted-foreground">
                <li><Link href="/terms" className="hover:text-foreground transition-colors">Terms & Conditions</Link></li>
                <li><Link href="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</Link></li>
                <li><Link href="/refunds" className="hover:text-foreground transition-colors">Refund Policy</Link></li>
                <li><a href="mailto:admin@givereply.com" className="hover:text-foreground transition-colors">Contact Us</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
            <p>© {new Date().getFullYear()} GiveReply. All rights reserved.</p>
            <p>Built for creators worldwide. Safe & compliant with Meta policies.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
