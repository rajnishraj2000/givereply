import type { Metadata } from "next"
import Link from "next/link"
import { Check, X, ArrowRight, Shield, Zap, Sparkles, HelpCircle, ExternalLink, MousePointerClick } from "lucide-react"
import { Logo } from "@/components/logo"

export const metadata: Metadata = {
  title: "GiveReply vs Linktree: Why Comment-to-DM Gets 300% More Clicks (2026)",
  description:
    "Stop losing 70% of your Instagram traffic to bio link drop-offs. Learn why creators are replacing Linktree with GiveReply's automated comment-to-DM system.",
  alternates: {
    canonical: "/compare/linktree",
  },
  openGraph: {
    title: "GiveReply vs Linktree — Why Auto-DM Destroys Link-in-Bio",
    description: "Compare the 5-step Linktree friction with 1-click Instagram Auto-DM delivery. See the conversion rate benchmarks.",
    url: "https://givereply.com/compare/linktree",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "GiveReply vs Linktree — Auto-DM vs Bio Link",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "GiveReply vs Linktree — Why Auto-DM Destroys Link-in-Bio",
    description: "Compare the 5-step Linktree friction with 1-click Instagram Auto-DM delivery.",
    images: ["/og-image.png"],
  },
}

export default function LinktreeComparisonPage() {
  const stepsComparison = [
    {
      method: "Traditional Linktree (High Drop-Off)",
      steps: [
        "1. Viewer watches your Reel or Post",
        "2. Viewer has to stop scrolling and tap your profile",
        "3. Viewer must locate the link in your bio",
        "4. Viewer clicks link and waits for external browser to open",
        "5. Viewer searches through 10+ buttons on your Linktree page",
      ],
      result: "📉 ~3.2% Average Click-Through Rate (70%+ drop-off)",
      type: "bad",
    },
    {
      method: "GiveReply Auto-DM (Instant Conversion)",
      steps: [
        "1. Viewer watches your Reel and comments \"GUIDE\"",
        "2. GiveReply instantly sends the direct link into their Instagram DM",
        "3. Viewer receives an instant phone push notification",
        "4. 1-Tap opens the link directly inside Instagram",
        "5. Bonus: You now have an active DM chat thread with the lead!",
      ],
      result: "🚀 ~18.7% Average Click-Through Rate (4-5x more clicks)",
      type: "good",
    },
  ]

  const faqs = [
    {
      q: "Can I use GiveReply together with Linktree?",
      a: "Yes! In fact, most creators keep a simple link in bio for general branding, but use GiveReply for every post and Reel call-to-action. Telling viewers 'Comment LINK below' generates immediate viral comments that boost Instagram's algorithm, while Linktree captures passive profile visits.",
    },
    {
      q: "Why does commenting on a post perform better than link in bio?",
      a: "Instagram's recommendation algorithm prioritizes posts with high comment volume. When dozens or hundreds of people comment keywords like 'SEND' or 'LINK', Instagram pushes your Reel to more non-followers. Link clicks in bio do not boost your post reach at all.",
    },
    {
      q: "Does GiveReply require viewers to leave Instagram?",
      a: "No! The link is delivered directly inside their Instagram Direct Message. When they tap it, it opens in Instagram's fast in-app browser without disrupting their experience.",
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
          <MousePointerClick className="size-3.5" /> Conversion Breakdown
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
          GiveReply vs Linktree: <br className="hidden sm:inline" />
          <span className="gradient-text">Why Auto-DM Gets 300% More Clicks</span>
        </h1>
        <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Saying &quot;Link in bio&quot; kills your conversions. Discover how automating Instagram DMs on post comments turns passive viewers into high-intent buyers on autopilot.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/signup" className="inline-flex items-center justify-center gap-2 h-12 px-8 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-all glow-primary">
            Start Free with GiveReply <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      {/* Side-by-Side Funnel Friction Comparison */}
      <section className="py-12 px-6 max-w-5xl mx-auto w-full">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-center mb-8">
          The Funnel Friction Test
        </h2>
        <div className="grid md:grid-cols-2 gap-8 items-stretch">
          {/* Linktree Box */}
          <div className="glass-card p-8 rounded-2xl border border-border/80 flex flex-col justify-between">
            <div>
              <span className="inline-block px-3 py-1 rounded-md bg-secondary text-xs font-semibold mb-4 text-muted-foreground">
                Old Method
              </span>
              <h3 className="text-xl font-bold mb-4">{stepsComparison[0].method}</h3>
              <ol className="space-y-4 text-sm text-muted-foreground">
                {stepsComparison[0].steps.map((s, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="size-5 rounded-full bg-secondary flex items-center justify-center text-xs shrink-0 font-medium">
                      {idx + 1}
                    </span>
                    <span>{s.slice(3)}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="mt-8 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm font-semibold text-center">
              {stepsComparison[0].result}
            </div>
          </div>

          {/* GiveReply Box */}
          <div className="glass-card p-8 rounded-2xl border-2 border-primary glow-primary flex flex-col justify-between relative">
            <div className="absolute -top-3.5 right-6 bg-primary text-primary-foreground px-3 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider">
              Proven Winner
            </div>
            <div>
              <span className="inline-block px-3 py-1 rounded-md bg-primary/20 text-xs font-semibold mb-4 text-primary">
                Modern Method
              </span>
              <h3 className="text-xl font-bold mb-4">{stepsComparison[1].method}</h3>
              <ol className="space-y-4 text-sm">
                {stepsComparison[1].steps.map((s, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="size-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs shrink-0 font-bold">
                      {idx + 1}
                    </span>
                    <span>{s.slice(3)}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="mt-8 p-4 rounded-xl bg-primary/10 border border-primary/20 text-primary text-sm font-semibold text-center">
              {stepsComparison[1].result}
            </div>
          </div>
        </div>
      </section>

      {/* 3 Core Advantages */}
      <section className="py-12 px-6 max-w-5xl mx-auto w-full">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-center mb-10">
          Why Top Instagram Creators Ditched &quot;Link In Bio&quot;
        </h2>
        <div className="grid sm:grid-cols-3 gap-6">
          <div className="glass-card p-6 rounded-xl border border-border">
            <div className="size-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-4">
              <Zap className="size-5" />
            </div>
            <h3 className="font-semibold text-base mb-2">Algorithm Boost</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              When viewers comment &quot;SEND&quot; to get your link, Instagram treats your post as highly engaging and shows it to thousands more people.
            </p>
          </div>

          <div className="glass-card p-6 rounded-xl border border-border">
            <div className="size-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-4">
              <Shield className="size-5" />
            </div>
            <h3 className="font-semibold text-base mb-2">Direct Relationship</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              A bio link click leaves no trace. An automated DM opens a permanent 1-on-1 direct message conversation in their inbox for future sales.
            </p>
          </div>

          <div className="glass-card p-6 rounded-xl border border-border">
            <div className="size-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-4">
              <Sparkles className="size-5" />
            </div>
            <h3 className="font-semibold text-base mb-2">Built-in Follower Gate</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Require users to follow your Instagram account before your link is unlocked. Turn every viral reel into permanent follower growth.
            </p>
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
          <h2 className="text-3xl font-bold tracking-tight">Upgrade from bio links today</h2>
          <p className="mt-4 text-muted-foreground text-sm">
            GiveReply lets you send your first 1,000 automated DMs completely free. No credit card required.
          </p>
          <Link href="/signup" className="mt-6 inline-flex items-center gap-2 px-8 h-12 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-all glow-primary">
            Start Free on GiveReply <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-border text-center text-xs text-muted-foreground max-w-4xl mx-auto leading-relaxed">
        <p className="mb-2">© {new Date().getFullYear()} GiveReply. All rights reserved.</p>
        <p className="text-[11px] text-muted-foreground/80">
          <strong>Disclaimer:</strong> Linktree is a registered trademark of Linktree Pty Ltd. GiveReply is an independent product and has no affiliation, endorsement, or sponsorship with Linktree Pty Ltd. All comparison data, conversion rates, and features are gathered from publicly available sources as of October 2026 and are provided strictly for truthful, factual informational and comparative purposes.
        </p>
      </footer>
    </div>
  )
}
