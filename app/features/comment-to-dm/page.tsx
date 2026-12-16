import type { Metadata } from "next"
import Link from "next/link"
import { Check, ArrowRight, MessageSquare, Zap, Sparkles, TrendingUp, ShieldCheck, HelpCircle } from "lucide-react"
import { Logo } from "@/components/logo"

export const metadata: Metadata = {
  title: "Instagram Comment to DM Automation — Auto-Reply with Links | GiveReply",
  description:
    "Instantly send automated direct messages with links, downloads, and offers when followers comment on your Instagram Reels and posts. Free for 1,000 DMs/month.",
  alternates: {
    canonical: "/features/comment-to-dm",
  },
  openGraph: {
    title: "Instagram Comment to DM Automation — Instant Link Delivery",
    description: "Convert Instagram comments into direct message leads on autopilot. Built-in human jitter delays and 100% Meta Graph API compliance.",
    url: "https://givereply.com/features/comment-to-dm",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Instagram Comment to DM Automation — GiveReply",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Instagram Comment to DM Automation — GiveReply",
    description: "Convert Instagram comments into direct message leads on autopilot.",
    images: ["/og-image.png"],
  },
}

export default function CommentToDmFeaturePage() {
  const benefits = [
    {
      icon: TrendingUp,
      title: "Explosive Reel Reach",
      desc: "Instagram's algorithm promotes posts with high comment velocity. Telling viewers to comment a keyword triggers dozens of comments within minutes.",
    },
    {
      icon: Zap,
      title: "Sub-5-Second Delivery",
      desc: "Your followers get the link directly in their DM inbox within seconds while their buying interest is at its highest.",
    },
    {
      icon: ShieldCheck,
      title: "100% Account Safe",
      desc: "GiveReply uses organic human jitter delays (800ms–1800ms) and randomized public replies so your account is never flagged as a bot by Instagram.",
    },
    {
      icon: MessageSquare,
      title: "Double Engagement Boost",
      desc: "GiveReply not only sends the private DM, but also automatically posts a public reply to their comment (e.g. 'Sent to your DMs! 🚀').",
    },
  ]

  const faqs = [
    {
      q: "Can I set different keywords for different posts?",
      a: "Yes! You can set specific automations for specific posts or Reels, or set a global automation that triggers across all your current and future posts.",
    },
    {
      q: "What if someone writes 'link please' instead of just 'LINK'?",
      a: "GiveReply includes smart keyword matching. If your keyword is 'LINK', it will recognize 'Link please', 'send link', or 'LINK!' seamlessly.",
    },
    {
      q: "Does this work on Instagram Stories or Live streams?",
      a: "GiveReply supports Instagram Reels, Feed Posts, Carousels, Direct Message keywords, and Story Replies. Live video comments are supported when saved as Replays.",
    },
    {
      q: "How many DMs can I send for free?",
      a: "GiveReply gives you 1,000 automated DMs every single month on the Free Plan. When your audience scales, our Pro plan is just $5/month (or $48/year — $4/mo) for Unlimited DMs.",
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
          <Sparkles className="size-3.5" /> Core Automation Engine
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
          Comment to DM Automation: <br className="hidden sm:inline" />
          <span className="gradient-text">Deliver Links Instantly While You Sleep</span>
        </h1>
        <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Stop manually replying &quot;check DMs&quot; to hundreds of comments. Let GiveReply automatically deliver your links, lead magnets, and affiliate codes in seconds.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/signup" className="inline-flex items-center justify-center gap-2 h-12 px-8 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-all glow-primary">
            Automate Your Comments Free <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      {/* Benefits Grid */}
      <section className="py-12 px-6 max-w-5xl mx-auto w-full">
        <div className="grid sm:grid-cols-2 gap-6">
          {benefits.map((b, idx) => (
            <div key={idx} className="glass-card p-8 rounded-2xl border border-border flex items-start gap-4">
              <div className="size-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <b.icon className="size-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg mb-2">{b.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{b.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Demonstration Visual */}
      <section className="py-12 px-6 max-w-4xl mx-auto w-full">
        <div className="glass-card p-8 sm:p-10 rounded-3xl border border-border">
          <div className="text-center max-w-lg mx-auto mb-8">
            <h2 className="text-2xl font-bold">The 3-Second Viral Loop</h2>
            <p className="text-sm text-muted-foreground mt-2">
              How comment-to-DM triggers algorithmic growth for creators.
            </p>
          </div>
          <div className="grid sm:grid-cols-3 gap-6 text-center">
            <div className="p-5 rounded-2xl bg-secondary/30 border border-border/80">
              <div className="text-2xl mb-2">💬</div>
              <p className="font-semibold text-sm">1. Viewer Comments</p>
              <p className="text-xs text-muted-foreground mt-1">&quot;Comment &apos;EBOOK&apos; below and I&apos;ll send you the guide&quot;</p>
            </div>
            <div className="p-5 rounded-2xl bg-secondary/30 border border-border/80">
              <div className="text-2xl mb-2">⚡</div>
              <p className="font-semibold text-sm">2. Instant Automated DM</p>
              <p className="text-xs text-muted-foreground mt-1">GiveReply delivers the direct link + friendly public comment reply</p>
            </div>
            <div className="p-5 rounded-2xl bg-secondary/30 border border-border/80">
              <div className="text-2xl mb-2">📈</div>
              <p className="font-semibold text-sm">3. Viral Reach Surges</p>
              <p className="text-xs text-muted-foreground mt-1">Instagram sees surging engagement and pushes your Reel to Explore</p>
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
          <h2 className="text-3xl font-bold tracking-tight">Ready to 10x your post conversions?</h2>
          <p className="mt-4 text-muted-foreground text-sm">
            Join hundreds of creators using GiveReply to automate their comments. Free forever for 1,000 DMs/month.
          </p>
          <Link href="/signup" className="mt-6 inline-flex items-center gap-2 px-8 h-12 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-all glow-primary">
            Start Free on GiveReply <ArrowRight className="size-4" />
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
