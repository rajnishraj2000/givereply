import type { Metadata } from "next"
import Link from "next/link"
import { Check, ArrowRight, MessageSquare, Zap, Sparkles, TrendingUp, ShieldCheck, HelpCircle } from "lucide-react"
import { MarketingNav, MarketingFooter } from "@/components/marketing-shell"
import { BreadcrumbSchema, FaqJsonLd } from "@/components/structured-data"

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

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "https://givereply.com" },
          { name: "Comment to DM", url: "https://givereply.com/features/comment-to-dm" },
        ]}
      />
      <FaqJsonLd faqs={faqs} />
      <MarketingNav />

      <main className="flex-1">
      {/* Hero Section */}
      <section className="pt-16 pb-12 px-6 text-center max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md border border-border bg-card text-blue-600 dark:text-blue-400 text-xs font-mono font-semibold mb-6">
          <Sparkles className="size-3.5" /> CORE AUTOMATION ENGINE
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
          Comment to DM Automation: <br className="hidden sm:inline" />
          <span className="text-blue-600 dark:text-blue-400">Deliver Links Instantly While You Sleep</span>
        </h1>
        <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Stop manually replying &quot;check DMs&quot; to hundreds of comments. Let GiveReply automatically deliver your links, lead magnets, and affiliate codes in seconds.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/signup" className="inline-flex items-center justify-center gap-2 h-12 px-8 rounded-lg bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 font-semibold text-sm transition-colors">
            Automate Your Comments Free <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      {/* Benefits Grid */}
      <section className="py-12 px-6 max-w-5xl mx-auto w-full">
        <div className="grid sm:grid-cols-2 gap-6">
          {benefits.map((b, idx) => (
            <div key={idx} className="rounded-xl border border-border bg-card p-8 flex items-start gap-4">
              <div className="size-12 rounded-lg border border-border bg-secondary text-foreground flex items-center justify-center shrink-0">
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
        <div className="rounded-xl border border-border bg-card p-8 sm:p-10">
          <div className="text-center max-w-lg mx-auto mb-8">
            <h2 className="text-2xl font-bold">The 3-Second Viral Loop</h2>
            <p className="text-sm text-muted-foreground mt-2">
              How comment-to-DM triggers algorithmic growth for creators.
            </p>
          </div>
          <div className="grid sm:grid-cols-3 gap-6 text-center">
            <div className="p-5 rounded-xl bg-secondary/30 border border-border">
              <div className="text-2xl mb-2">💬</div>
              <p className="font-semibold text-sm">1. Viewer Comments</p>
              <p className="text-xs text-muted-foreground mt-1">&quot;Comment &apos;EBOOK&apos; below and I&apos;ll send you the guide&quot;</p>
            </div>
            <div className="p-5 rounded-xl bg-secondary/30 border border-border">
              <div className="text-2xl mb-2">⚡</div>
              <p className="font-semibold text-sm">2. Instant Automated DM</p>
              <p className="text-xs text-muted-foreground mt-1">GiveReply delivers the direct link + friendly public comment reply</p>
            </div>
            <div className="p-5 rounded-xl bg-secondary/30 border border-border">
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
            <div key={i} className="rounded-xl border border-border bg-card p-6">
              <h3 className="font-semibold text-base mb-2 flex items-center gap-2">
                <HelpCircle className="size-4 text-blue-600 dark:text-blue-400 shrink-0" /> {faq.q}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed pl-6">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 px-6 text-center border-t border-border mt-12 bg-secondary/10">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold tracking-tight">Ready to scale your post conversions?</h2>
          <p className="mt-4 text-muted-foreground text-sm">
            Start with 1,000 free automated DMs every month, or unlock Unlimited DMs for $5/month ($48/year — Save 20%).
          </p>
          <Link href="/signup" className="mt-6 inline-flex items-center gap-2 px-8 h-12 rounded-lg bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 font-semibold text-sm transition-colors">
            Start Free on GiveReply <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
      </main>

      <MarketingFooter />
    </div>
  )
}
