"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Crown, Check, ArrowRight, Shield, Clock, Zap, MessageSquare, Loader2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { PLANS, getPlanConfig, getDMUsagePercent } from "@/lib/plans"

export default function BillingPage() {
  const [user, setUser] = useState<any>(null)
  const [subscription, setSubscription] = useState<any>(null)
  const [monthlyDMs, setMonthlyDMs] = useState(0)
  const [loading, setLoading] = useState(true)
  const [upgrading, setUpgrading] = useState(false)
  const searchParams = useSearchParams()

  useEffect(() => {
    // If returning from Dodo checkout, verify the subscription
    const subscriptionId = searchParams.get("subscription_id")
    if (subscriptionId) {
      verifySubscription(subscriptionId)
    }
    loadData()
  }, [])

  async function verifySubscription(subscriptionId: string) {
    try {
      const res = await fetch("/api/billing/verify-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscription_id: subscriptionId }),
      })
      const data = await res.json()
      if (data.success) {
        // Remove query params and reload
        window.history.replaceState({}, "", "/dashboard/billing")
        window.location.reload()
      }
    } catch (err) {
      console.error("Subscription verification failed:", err)
    }
  }

  async function loadData() {
    const supabase = createClient()
    const { data: { user: authUser } } = await supabase.auth.getUser()
    if (!authUser) return

    // Sync plan server-side first (auto-downgrades expired Pro subscriptions)
    await fetch("/api/billing/sync").catch(() => {})

    const { data: profile } = await supabase.from("users").select("*").eq("id", authUser.id).maybeSingle()
    const { data: sub } = await supabase
      .from("subscriptions")
      .select("*")
      .eq("user_id", authUser.id)
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle()
    const { data: workspaces } = await supabase.from("workspaces").select("dm_count_month").eq("user_id", authUser.id)
    const totalDMs = workspaces?.reduce((sum: number, w: any) => sum + (w.dm_count_month || 0), 0) || 0

    setUser(profile)
    setSubscription(sub)
    setMonthlyDMs(totalDMs)
    setLoading(false)
  }

  async function handleUpgrade() {
    setUpgrading(true)
    try {
      const res = await fetch("/api/billing/create-order", { method: "POST" })
      const data = await res.json()
      if (data.error) throw new Error(data.error)

      // Redirect to Dodo Payments checkout
      if (data.checkout_url) {
        window.location.href = data.checkout_url
      } else {
        throw new Error("No checkout URL received")
      }
    } catch (err: any) {
      console.error("Upgrade failed:", err)
      alert(err.message || "Upgrade failed. Please try again.")
      setUpgrading(false)
    }
  }

  if (loading) {
    return <div className="flex min-h-[60vh] items-center justify-center"><div className="size-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
  }

  const currentPlan = getPlanConfig(user?.plan || "free")
  const usagePercent = getDMUsagePercent(user?.plan || "free", monthlyDMs)
  const isPro = user?.plan === "pro"

  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 py-7 sm:px-8 lg:px-10">
      <header className="border-b border-border pb-7">
        <h1 className="text-3xl font-semibold tracking-tight">Billing</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage your plan and subscription.</p>
      </header>

      {/* Current Plan */}
      <section className="mt-7 glass-card p-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className={`size-12 rounded-xl flex items-center justify-center ${isPro ? "bg-primary/10" : "bg-secondary"}`}>
              {isPro ? <Crown className="size-6 text-primary" /> : <Zap className="size-6 text-muted-foreground" />}
            </div>
            <div>
              <h2 className="text-lg font-semibold">{currentPlan.displayName} Plan</h2>
              <p className="text-sm text-muted-foreground">
                {isPro ? "₹299/month" : "Free forever"}
                {subscription && ` • Renews ${new Date(subscription.current_period_end).toLocaleDateString()}`}
              </p>
            </div>
          </div>
          {isPro && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/20 px-3 py-1 text-xs font-semibold text-primary">
              <Crown className="size-3" /> Active
            </span>
          )}
        </div>

        {/* Usage bar */}
        {currentPlan.dmLimit > 0 && (
          <div className="mt-6 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">DMs used this month</span>
              <span className="font-medium">{monthlyDMs} / {currentPlan.dmLimit.toLocaleString()}</span>
            </div>
            <div className="h-3 rounded-full bg-secondary overflow-hidden">
              <div className={`h-full rounded-full transition-all duration-500 ${usagePercent > 90 ? "bg-destructive" : usagePercent > 70 ? "bg-yellow-500" : "bg-primary"}`} style={{ width: `${usagePercent}%` }} />
            </div>
          </div>
        )}
      </section>

      {/* Plan Comparison */}
      <section className="mt-8">
        <h2 className="text-lg font-semibold mb-6">Compare Plans</h2>
        <div className="grid md:grid-cols-2 gap-6">
          {/* Free */}
          <div className={`rounded-2xl border p-6 ${!isPro ? "border-primary" : "border-border"}`}>
            <h3 className="text-lg font-semibold">Free</h3>
            <div className="mt-2"><span className="text-3xl font-bold">₹0</span><span className="text-muted-foreground text-sm">/month</span></div>
            <ul className="mt-6 space-y-3">
              {[
                { text: "1 Instagram Account", has: true },
                { text: "1,000 DMs per month", has: true },
                { text: "Comment → DM Automation", has: true },
                { text: "Contact CRM + Export", has: true },
                { text: "Message Logs", has: true },
                { text: "Follower Gate", has: false },
                { text: "Follow-Up Messages", has: false },
                { text: "\"Powered by GiveReply\" branding", has: true },
              ].map(item => (
                <li key={item.text} className={`flex items-center gap-3 text-sm ${!item.has && "text-muted-foreground line-through"}`}>
                  <Check className={`size-4 shrink-0 ${item.has ? "text-primary" : "text-muted-foreground/30"}`} />
                  {item.text}
                </li>
              ))}
            </ul>
            {!isPro && <div className="mt-6 h-10 rounded-lg border border-border flex items-center justify-center text-sm font-medium text-muted-foreground">Current Plan</div>}
          </div>

          {/* Pro */}
          <div className={`rounded-2xl border-2 p-6 relative ${isPro ? "border-primary glow-primary" : "border-primary/50"}`}>
            {!isPro && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1 text-xs font-semibold text-primary-foreground">
                <Crown className="size-3" /> RECOMMENDED
              </div>
            )}
            <h3 className="text-lg font-semibold">Pro</h3>
            <div className="mt-2"><span className="text-3xl font-bold">₹299</span><span className="text-muted-foreground text-sm">/month</span></div>
            <ul className="mt-6 space-y-3">
              {[
                "2 Instagram Accounts",
                "Unlimited DMs per month",
                "Everything in Free",
                "Follower Gate — require follow before DM",
                "Follow-Up Messages — automated sequences",
                "Priority Support",
                "No branding",
              ].map(item => (
                <li key={item} className="flex items-center gap-3 text-sm">
                  <Check className="size-4 text-primary shrink-0" /> {item}
                </li>
              ))}
            </ul>
            {isPro ? (
              <div className="mt-6 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-sm font-medium text-primary">
                <Crown className="size-4 mr-2" /> Current Plan
              </div>
            ) : (
              <button
                onClick={handleUpgrade}
                disabled={upgrading}
                className="mt-6 w-full h-11 rounded-lg bg-primary text-primary-foreground font-semibold text-sm flex items-center justify-center gap-2 hover:bg-primary/90 transition-all glow-primary-hover"
              >
                {upgrading ? <Loader2 className="size-4 animate-spin" /> : <>Upgrade to Pro <ArrowRight className="size-4" /></>}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Features breakdown */}
      <section className="mt-10 glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="text-sm font-semibold">Feature Comparison</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground">Feature</th>
                <th className="text-center px-6 py-3 text-xs font-medium text-muted-foreground">Free</th>
                <th className="text-center px-6 py-3 text-xs font-medium text-muted-foreground">Pro ₹299</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {[
                { feature: "Instagram Accounts", free: "1", pro: "2" },
                { feature: "DMs per Month", free: "1,000", pro: "Unlimited" },
                { feature: "Comment → DM", free: "✅", pro: "✅" },
                { feature: "DM Keyword Trigger", free: "✅", pro: "✅" },
                { feature: "Story Reply Trigger", free: "✅", pro: "✅" },
                { feature: "Follower Gate", free: "❌", pro: "✅" },
                { feature: "Follow-Up Messages", free: "❌", pro: "✅" },
                { feature: "Contact CRM", free: "✅", pro: "✅" },
                { feature: "CSV Export", free: "✅", pro: "✅" },
                { feature: "GiveReply Branding", free: "Yes", pro: "Removed" },
              ].map(row => (
                <tr key={row.feature} className="hover:bg-secondary/20">
                  <td className="px-6 py-3 font-medium">{row.feature}</td>
                  <td className="px-6 py-3 text-center text-muted-foreground">{row.free}</td>
                  <td className="px-6 py-3 text-center">{row.pro}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
