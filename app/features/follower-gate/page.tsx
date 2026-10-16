import type { Metadata } from "next"
import Link from "next/link"
import { Check, ArrowRight, Shield, Zap, Sparkles, UserCheck, Smartphone, Lock, Unlock, HelpCircle } from "lucide-react"
import { Logo } from "@/components/logo"

export const metadata: Metadata = {
  title: "Instagram Follower Gate — Grow Real Followers on Autopilot | GiveReply",
  description:
    "Turn every viral Instagram Reel into hundreds of loyal followers. GiveReply's Follower Gate checks if commenters follow you before unlocking your links, discounts, and guides.",
  alternates: {
    canonical: "/features/follower-gate",
  },
  openGraph: {
    title: "Instagram Follower Gate — Convert Comments into Real Followers",
    description: "Require users to follow your account before your link is unlocked. Works seamlessly inside Instagram DMs with official Meta API compliance.",
    url: "https://givereply.com/features/follower-gate",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Instagram Follower Gate — GiveReply",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Instagram Follower Gate — GiveReply",
    description: "Require users to follow your account before your link is unlocked.",
    images: ["/og-image.png"],
  },
}

export default function FollowerGateFeaturePage() {
  const steps = [
    {
      icon: MessageSquareIcon,
      title: "1. Viewer Comments on Your Reel",
      desc: "A viewer comments your keyword (e.g. \"PRESET\" or \"LINK\") on your Instagram post or Reel.",
    },
    {
      icon: Lock,
      title: "2. Automatic Follow Verification",
      desc: "GiveReply instantly queries the official Meta Graph API in real time to check if the commenter follows your profile.",
    },
    {
      icon: Smartphone,
      title: "3. Interactive 'Follow to Unlock' Card",
      desc: "If they aren't following yet, they receive an interactive direct message with your profile handle and a 1-tap 'I Followed! ✅' button.",
    },
    {
      icon: Unlock,
      title: "4. Instant Content Delivery",
      desc: "As soon as they follow and tap the button (or reply 'DONE'), your link and download are unlocked immediately.",
    },
  ]

  function MessageSquareIcon(props: any) {
    return <Zap {...props} />
  }

  const faqs = [
    {
      q: "Does this violate Instagram's Community Guidelines?",
      a: "No! GiveReply exclusively uses Meta's official Instagram Graph API. Asking viewers to follow in exchange for content is a standard creator marketing practice, and our webhook integration is 100% compliant with Meta platform policies.",
    },
    {
      q: "What happens if a user is already following me?",
      a: "GiveReply recognizes existing followers immediately! They bypass the gate entirely and receive their direct message and link within 2 to 3 seconds.",
    },
    {
      q: "Can users on desktop Instagram unlock the content?",
      a: "Yes! While mobile users get an interactive 1-tap button, desktop users can simply reply 'DONE' in the DM, and GiveReply will verify their follow status and unlock the content automatically.",
    },
    {
      q: "How many new followers can I expect?",
      a: "Creators using GiveReply's Follower Gate typically report a 3x to 5x increase in follower conversion compared to standard link giveaways where people take the link without following.",
    },
  ]

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(f => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.a,
      },
    })),
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary/20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Navigation */}
      <nav className="border-b border-border/60 bg-background/80 backdrop-blur-md sticky top-0 z-50">
        <div className="mx-auto max-w-7xl px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Logo className="size-8" />
            <span className="font-bold text-lg tracking-tight">GiveReply</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Log In
            </Link>
            <Link href="/signup" className="text-sm font-medium px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-all glow-primary">
              Get Started Free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-16 pb-12 px-6 text-center max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold mb-6">
          <Shield className="size-3.5" /> High-Growth Creator Feature
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
          Instagram Follower Gate: <br className="hidden sm:inline" />
          <span className="gradient-text">Turn Comments into Loyal Followers</span>
        </h1>
        <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Don&apos;t give away your best guides, links, and presets for free. Require viewers to follow your account before the DM is delivered — and grow by hundreds of real followers every week.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/signup" className="inline-flex items-center justify-center gap-2 h-12 px-8 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-all glow-primary">
            Try Follower Gate Today <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      {/* Step by Step Flow */}
      <section className="py-12 px-6 max-w-5xl mx-auto w-full">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-center mb-12">
          How the Follower Gate Works
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((st, i) => (
            <div key={i} className="glass-card p-6 rounded-2xl border border-border flex flex-col justify-between">
              <div>
                <div className="size-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-5">
                  <st.icon className="size-6" />
                </div>
                <h3 className="font-semibold text-base mb-2">{st.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{st.desc}</p>
              </div>
              <div className="mt-6 pt-4 border-t border-border/60 text-xs font-medium text-primary flex items-center gap-1">
                Step 0{i + 1}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Visual Mockup Preview */}
      <section className="py-12 px-6 max-w-4xl mx-auto w-full">
        <div className="glass-card p-8 rounded-3xl border border-primary/30 glow-primary">
          <div className="max-w-md mx-auto space-y-4">
            <div className="text-center mb-6">
              <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Live Experience Preview</span>
              <h3 className="text-lg font-bold mt-1">What your followers see in Instagram DM</h3>
            </div>
            
            {/* Bot gate card simulation */}
            <div className="bg-secondary/40 border border-border rounded-2xl p-5 space-y-4 shadow-lg">
              <div className="flex items-center gap-3 pb-3 border-b border-border/60">
                <div className="size-10 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm">
                  G
                </div>
                <div>
                  <p className="text-sm font-semibold">@yourbrand</p>
                  <p className="text-xs text-muted-foreground">Follow to Unlock</p>
                </div>
              </div>
              <p className="text-xs text-foreground/90 leading-relaxed">
                🔒 Follow <strong>@yourbrand</strong> to unlock your exclusive guide & bonus link!
              </p>
              <div className="pt-2">
                <div className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-xs text-center shadow-sm">
                  I Followed! ✅
                </div>
              </div>
            </div>

            {/* Success unlocked simulation */}
            <div className="bg-primary/10 border border-primary/20 rounded-2xl p-4 text-xs space-y-1 text-primary">
              <p className="font-semibold">🎉 Thanks for following!</p>
              <p className="text-muted-foreground">Here is your unlocked guide: <strong>https://givereply.com/guide</strong></p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-12 px-6 max-w-4xl mx-auto w-full">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-center mb-8">
          Frequently Asked Questions
        </h2>
        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div key={i} className="glass-card p-6 rounded-xl border border-border">
              <h3 className="font-semibold text-base mb-2 flex items-center gap-2">
                <HelpCircle className="size-4 text-primary shrink-0" /> {faq.q}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed pl-6">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 px-6 text-center border-t border-border mt-12 bg-secondary/10">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold tracking-tight">Supercharge your follower growth</h2>
          <p className="mt-4 text-muted-foreground text-sm">
            Activate Follower Gate on your next Instagram Reel in less than 2 minutes with GiveReply.
          </p>
          <Link href="/signup" className="mt-6 inline-flex items-center gap-2 px-8 h-12 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-all glow-primary">
            Get Started Free <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-border text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} GiveReply. All rights reserved. Built with Meta Graph API.
      </footer>
    </div>
  )
}
