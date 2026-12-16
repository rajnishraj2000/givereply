import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Logo } from "@/components/logo"

/**
 * Shared top navigation for public SEO/AEO marketing, comparison, and tool pages.
 */
export function MarketingNav({ ctaLabel = "Get Started Free" }: { ctaLabel?: string }) {
  return (
    <header className="border-b border-border bg-background/85 backdrop-blur-md sticky top-0 z-50">
      <nav aria-label="Primary navigation" className="mx-auto max-w-7xl px-5 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <Logo className="size-7" />
          <span className="font-bold text-base tracking-tight">GiveReply</span>
        </Link>

        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
          <Link href="/features/comment-to-dm" className="hover:text-foreground transition-colors">
            Comment to DM
          </Link>
          <Link href="/features/follower-gate" className="hover:text-foreground transition-colors">
            Follower Gate
          </Link>
          <Link href="/compare/manychat" className="hover:text-foreground transition-colors">
            vs ManyChat
          </Link>
          <Link href="/tools/instagram-dm-script-generator" className="hover:text-foreground transition-colors">
            Free Script Tool
          </Link>
          <Link href="/#pricing" className="hover:text-foreground transition-colors">
            Pricing
          </Link>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors hidden sm:inline px-2.5">
            Log in
          </Link>
          <Link
            href="/signup"
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 text-sm font-semibold transition-colors"
          >
            {ctaLabel} <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </nav>
    </header>
  )
}

/**
 * Shared footer providing structured internal cross-links for SEO crawlers and users.
 */
export function MarketingFooter({ disclaimer }: { disclaimer?: string }) {
  return (
    <footer className="border-t border-border bg-background py-12 px-5 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 text-sm">
          <div>
            <h4 className="font-semibold text-foreground mb-3">Features</h4>
            <ul className="space-y-2 text-muted-foreground text-xs">
              <li><Link href="/features/comment-to-dm" className="hover:text-foreground transition-colors">Comment to DM</Link></li>
              <li><Link href="/features/follower-gate" className="hover:text-foreground transition-colors">Follower Gate</Link></li>
              <li><Link href="/#pricing" className="hover:text-foreground transition-colors">Pricing ($5/mo · $48/yr)</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-foreground mb-3">Compare</h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li><Link href="/compare/manychat" className="hover:text-foreground transition-colors">GiveReply vs ManyChat</Link></li>
              <li><Link href="/compare/linktree" className="hover:text-foreground transition-colors">GiveReply vs Linktree</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-foreground mb-3">Resources</h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li><Link href="/tools/instagram-dm-script-generator" className="hover:text-foreground transition-colors">DM Script Generator</Link></li>
              <li><Link href="/signup" className="hover:text-foreground transition-colors">Start Free (1,000 DMs/mo)</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-foreground mb-3">Legal</h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li><Link href="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-foreground transition-colors">Terms of Service</Link></li>
              <li><Link href="/refunds" className="hover:text-foreground transition-colors">Refund Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-border text-xs text-muted-foreground space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <p>© {new Date().getFullYear()} GiveReply. All rights reserved.</p>
            <p>Official Meta Instagram Graph API • Built for creators worldwide</p>
          </div>
          {disclaimer && (
            <p className="text-[11px] text-muted-foreground/80 leading-relaxed">{disclaimer}</p>
          )}
        </div>
      </div>
    </footer>
  )
}
