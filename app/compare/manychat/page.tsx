import type { Metadata } from "next"
import Link from "next/link"
import { Check, X, ArrowRight, Shield, Zap, Sparkles, Crown, HelpCircle } from "lucide-react"
import { Logo } from "@/components/logo"

export const metadata: Metadata = {
  title: "GiveReply vs ManyChat: The Best ManyChat Alternative for Instagram (2026)",
  description:
    "Looking for a ManyChat alternative? GiveReply offers 1,000 free DMs/month and flat ₹299/month Pro with unlimited DMs. No contact-list penalties, no confusing flows. Compare features and pricing.",
  alternates: {
    canonical: "/compare/manychat",
  },
  openGraph: {
    title: "GiveReply vs ManyChat — The #1 Creator-Friendly Alternative",
    description: "Say goodbye to ManyChat's contact tax. Enjoy flat-rate Instagram DM automation with follower gates and zero per-subscriber markups.",
    url: "https://givereply.com/compare/manychat",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "GiveReply vs ManyChat — Instagram DM Automation",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "GiveReply vs ManyChat — The #1 Creator-Friendly Alternative",
    description: "Say goodbye to ManyChat's contact tax. Enjoy flat-rate Instagram DM automation.",
    images: ["/og-image.png"],
  },
}

export default function ManyChatComparisonPage() {
  const comparisonData = [
    {
      feature: "Free Tier",
      givereply: "1,000 DMs / Month (Free Forever)",
      manychat: "Limited to 1,000 contacts total",
      winner: "givereply",
    },
    {
      feature: "Pro Pricing",
      givereply: "Flat ₹299 / Month ($3.60 USD) — Unlimited DMs",
      manychat: "$15/mo up to 500 contacts, then scales up to $145+/mo",
      winner: "givereply",
    },
    {
      feature: "Contact Tax (Price hikes as list grows)",
      givereply: "❌ Never. Flat rate forever.",
      manychat: "⚠️ Yes. You pay more as people DM you.",
      winner: "givereply",
    },
    {
      feature: "Follower Gate (Require follow to unlock DM)",
      givereply: "✅ Built-in 1-click feature (grows real followers)",
      manychat: "Requires complex manual flowchart setups",
      winner: "givereply",
    },
    {
      feature: "Comment → DM Automation",
      givereply: "✅ Instant with organic human jitter delay",
      manychat: "✅ Supported",
      winner: "tie",
    },
    {
      feature: "Automated Follow-Up Sequences",
      givereply: "✅ Time-delayed sequences (1h, 24h later)",
      manychat: "✅ Supported",
      winner: "tie",
    },
    {
      feature: "Setup Time",
      givereply: "⚡ Under 2 minutes (no flowchart builder needed)",
      manychat: "⏱️ 30+ minutes (complex visual node canvas)",
      winner: "givereply",
    },
    {
      feature: "Official Meta Graph API Compliant",
      givereply: "✅ 100% Meta compliant (no scraping, zero ban risk)",
      manychat: "✅ Meta Business Partner",
      winner: "tie",
    },
    {
      feature: "Indian Payments & UPI Support",
      givereply: "✅ Native UPI, GPay, PhonePe, Cards (Dodo Payments)",
      manychat: "❌ International cards only (USD recurring billing)",
      winner: "givereply",
    },
  ]

  const faqs = [
    {
      q: "Why is GiveReply so much cheaper than ManyChat?",
      a: "ManyChat was built over 8 years ago for Facebook Messenger chatbots and large enterprise teams with bloated drag-and-drop flowchart engines. GiveReply is purpose-built specifically for Instagram creators, Reels, and modern comment-to-DM conversion. Our lean, modern architecture allows us to offer flat-rate pricing without charging you a 'tax' on every new follower you gain.",
    },
    {
      q: "Can I switch from ManyChat to GiveReply without losing followers?",
      a: "Yes! Connecting your Instagram account to GiveReply takes only 60 seconds through official Meta OAuth. GiveReply interacts with your public post comments and DMs directly. You can disconnect ManyChat anytime with zero disruption to your Instagram profile.",
    },
    {
      q: "Is GiveReply safe for my Instagram account?",
      a: "100% safe. GiveReply exclusively uses Meta's official Instagram Graph API. We never ask for your Instagram password, never use browser extensions or scraping scripts, and strictly follow Meta's messaging rate guidelines with built-in human organic delays.",
    },
    {
      q: "How does the Follower Gate compare to ManyChat?",
      a: "In ManyChat, checking if someone follows you requires building an intricate flowchart with conditional branches, API calls, and logic gates. In GiveReply, it is literally a single checkbox: 'Require follow before sending DM'. When checked, GiveReply automatically verifies follow status and prompts non-followers with an interactive card.",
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
          <Sparkles className="size-3.5" /> 2026 Comparison Guide
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
          GiveReply vs ManyChat: <br className="hidden sm:inline" />
          <span className="gradient-text">The Creator-Friendly Alternative</span>
        </h1>
        <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Tired of ManyChat charging you more money every time your audience grows? Discover why 500+ creators are switching to GiveReply for simple, flat-rate Instagram DM automation.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/signup" className="inline-flex items-center justify-center gap-2 h-12 px-8 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-all glow-primary">
            Try GiveReply Free (1,000 DMs/mo) <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      {/* Pricing Comparison Cards */}
      <section className="py-12 px-6 max-w-5xl mx-auto w-full">
        <div className="grid md:grid-cols-2 gap-8 items-stretch">
          {/* GiveReply Card */}
          <div className="glass-card p-8 rounded-2xl border-2 border-primary relative flex flex-col justify-between glow-primary">
            <div className="absolute -top-3.5 left-8 bg-primary text-primary-foreground px-3 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider">
              Best Value for Creators
            </div>
            <div>
              <h3 className="text-2xl font-bold">GiveReply</h3>
              <p className="text-sm text-muted-foreground mt-1">Simple, flat-rate, high-converting</p>
              <div className="mt-6 flex items-baseline gap-2">
                <span className="text-4xl font-extrabold text-foreground">₹299</span>
                <span className="text-muted-foreground text-sm">/ month ($3.60)</span>
              </div>
              <p className="text-xs text-primary font-medium mt-1">Unlimited DMs • Never scales with contacts</p>
              
              <ul className="mt-6 space-y-3 text-sm">
                <li className="flex items-center gap-3">
                  <Check className="size-4 text-primary shrink-0" />
                  <span><strong>1,000 Free DMs</strong> every month</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="size-4 text-primary shrink-0" />
                  <span><strong>No contact penalties:</strong> 10k or 100k followers costs the same</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="size-4 text-primary shrink-0" />
                  <span><strong>1-Click Follower Gate:</strong> Grow real followers</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="size-4 text-primary shrink-0" />
                  <span><strong>UPI, GPay & Indian Cards</strong> accepted natively</span>
                </li>
              </ul>
            </div>
            <Link href="/signup" className="mt-8 w-full h-11 rounded-lg bg-primary text-primary-foreground font-semibold text-sm flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors">
              Start Free on GiveReply
            </Link>
          </div>

          {/* ManyChat Card */}
          <div className="glass-card p-8 rounded-2xl border border-border flex flex-col justify-between opacity-90">
            <div>
              <h3 className="text-2xl font-bold">ManyChat</h3>
              <p className="text-sm text-muted-foreground mt-1">Enterprise multi-channel bot builder</p>
              <div className="mt-6 flex items-baseline gap-2">
                <span className="text-4xl font-extrabold text-foreground">$15 - $145+</span>
                <span className="text-muted-foreground text-sm">/ month</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Price automatically increases as contact list grows</p>
              
              <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
                <li className="flex items-center gap-3">
                  <X className="size-4 text-destructive shrink-0" />
                  <span>Only 500 contacts on base plan ($15/mo)</span>
                </li>
                <li className="flex items-center gap-3">
                  <X className="size-4 text-destructive shrink-0" />
                  <span>$45/mo for 5,000 contacts, $145/mo for 25,000</span>
                </li>
                <li className="flex items-center gap-3">
                  <X className="size-4 text-destructive shrink-0" />
                  <span>Complex visual node trees required for basic DM tasks</span>
                </li>
                <li className="flex items-center gap-3">
                  <X className="size-4 text-destructive shrink-0" />
                  <span>No UPI support (international USD billing only)</span>
                </li>
              </ul>
            </div>
            <div className="mt-8 text-center text-xs text-muted-foreground py-3">
              Expensive for solopreneurs & creators
            </div>
          </div>
        </div>
      </section>

      {/* Detailed Feature Table */}
      <section className="py-12 px-6 max-w-5xl mx-auto w-full">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-center mb-8">
          Feature-by-Feature Breakdown
        </h2>
        <div className="overflow-x-auto glass-card rounded-2xl border border-border">
          <table className="w-full text-sm text-left">
            <thead className="bg-secondary/40 border-b border-border text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-6 py-4 font-semibold">Feature</th>
                <th className="px-6 py-4 font-semibold text-primary">GiveReply</th>
                <th className="px-6 py-4 font-semibold">ManyChat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {comparisonData.map((row, idx) => (
                <tr key={idx} className="hover:bg-secondary/20 transition-colors">
                  <td className="px-6 py-4 font-medium text-foreground">{row.feature}</td>
                  <td className="px-6 py-4 text-foreground font-medium">
                    <span className="inline-flex items-center gap-1.5 text-primary">
                      {row.givereply}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">{row.manychat}</td>
                </tr>
              ))}
            </tbody>
          </table>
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
          <h2 className="text-3xl font-bold tracking-tight">Ready to switch to GiveReply?</h2>
          <p className="mt-4 text-muted-foreground text-sm">
            Set up your first comment-to-DM automation in less than 2 minutes. Free forever for 1,000 DMs/month.
          </p>
          <Link href="/signup" className="mt-6 inline-flex items-center gap-2 px-8 h-12 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-all glow-primary">
            Start Free Now <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="py-8 px-6 border-t border-border text-center text-xs text-muted-foreground max-w-4xl mx-auto leading-relaxed">
        <p className="mb-2">© {new Date().getFullYear()} GiveReply. All rights reserved.</p>
        <p className="text-[11px] text-muted-foreground/80">
          <strong>Disclaimer:</strong> ManyChat is a registered trademark of ManyChat, Inc. GiveReply is an independent product and has no affiliation, endorsement, or sponsorship with ManyChat, Inc. All comparison data, prices, and features are gathered from publicly available sources as of October 2026 and are provided strictly for truthful, factual informational and comparative purposes.
        </p>
      </footer>
    </div>
  )
}
