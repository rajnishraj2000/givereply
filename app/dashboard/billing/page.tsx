"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Crown, Check, ArrowRight, Shield, Clock, Zap, MessageSquare, Loader2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { PLANS, getPlanConfig, getDMUsagePercent, type BillingInterval } from "@/lib/plans"

export default function BillingPage() {
  const [user, setUser] = useState<any>(null)
  const [subscription, setSubscription] = useState<any>(null)
  const [monthlyDMs, setMonthlyDMs] = useState(0)
  const [loading, setLoading] = useState(true)
  const [upgrading, setUpgrading] = useState(false)
  const [billingInterval, setBillingInterval] = useState<BillingInterval>("yearly")
  const searchParams = useSearchParams()

  useEffect(() => {
    // If returning from Dodo checkout, verify the subscription
    const subscriptionId = searchParams.get("subscription_id")
    const paymentId = searchParams.get("payment_id")
    if (subscriptionId) {
      verifySubscription(subscriptionId, paymentId)
    }
    loadData()
  }, [])

  async function verifySubscription(subscriptionId: string, paymentId: string | null) {
    try {
      const res = await fetch("/api/billing/verify-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subscription_id: subscriptionId,
          ...(paymentId ? { payment_id: paymentId } : {}),
        }),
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
      const res = await fetch("/api/billing/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ interval: billingInterval }),
      })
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
  const activeIsYearly = Boolean(subscription && subscription.currency !== "INR" && subscription.amount >= PLANS.pro.yearlyPrice)
  const activePlanPriceLabel = !isPro
    ? "Free forever"
    : subscription?.currency === "INR"
      ? `₹${subscription.amount}/month`
      : activeIsYearly
        ? `$${PLANS.pro.yearlyPrice}/year ($${PLANS.pro.yearlyMonthlyEquivalent}/mo)`
        : `$${PLANS.pro.price}/month`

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
                {activePlanPriceLabel}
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-semibold">Compare Plans</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Switch to yearly billing to save ${PLANS.pro.price * 12 - PLANS.pro.yearlyPrice}/year ({PLANS.pro.yearlyDiscountPercent}% off).
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Billing interval"
            className="inline-flex items-center self-start sm:self-auto rounded-full border border-border bg-card p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={billingInterval === "monthly"}
              onClick={() => setBillingInterval("monthly")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                billingInterval === "monthly"
                  ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Monthly ($5/mo)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={billingInterval === "yearly"}
              onClick={() => setBillingInterval("yearly")}
              className={`inline-flex items-center gap-1.5 pl-3.5 pr-2 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                billingInterval === "yearly"
                  ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span>Yearly ($48/yr)</span>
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
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Free */}
          <div className={`rounded-2xl border p-6 flex flex-col justify-between ${!isPro ? "border-primary" : "border-border"}`}>
            <div>
              <h3 className="text-lg font-semibold">Free</h3>
              <div className="mt-2"><span className="text-3xl font-bold font-mono">$0</span><span className="text-muted-foreground text-sm">/month</span></div>
              <p className="text-xs text-muted-foreground mt-1">Free forever • No card required</p>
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
            </div>
            {!isPro && <div className="mt-6 h-10 rounded-lg border border-border flex items-center justify-center text-sm font-medium text-muted-foreground">Current Plan</div>}
          </div>

          {/* Pro */}
          <div className={`rounded-2xl border-2 p-6 relative flex flex-col justify-between ${isPro ? "border-primary" : "border-zinc-950 dark:border-zinc-100"}`}>
            {!isPro && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-1 text-xs font-semibold text-white">
                <Crown className="size-3" /> {billingInterval === "yearly" ? "SAVE 20% YEARLY" : "RECOMMENDED"}
              </div>
            )}
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-semibold">Pro</h3>
                {billingInterval === "yearly" && (
                  <span className="rounded bg-emerald-500/15 border border-emerald-500/25 px-2 py-0.5 text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-400">
                    SAVE $12/YR
                  </span>
                )}
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                {billingInterval === "yearly" ? (
                  <>
                    <span className="text-lg font-mono text-muted-foreground line-through">$5</span>
                    <span className="text-3xl font-bold font-mono">$4</span>
                    <span className="text-muted-foreground text-sm">/month</span>
                  </>
                ) : (
                  <>
                    <span className="text-3xl font-bold font-mono">$5</span>
                    <span className="text-muted-foreground text-sm">/month</span>
                  </>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {billingInterval === "yearly"
                  ? "Billed $48/year (20% discount)"
                  : "Billed monthly • Switch to yearly to pay $4/mo"}
              </p>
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
            </div>
            {isPro ? (
              <div className="mt-6 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-sm font-medium text-primary">
                <Crown className="size-4 mr-2" /> Current Plan
              </div>
            ) : (
              <div className="mt-6 space-y-2">
                <button
                  onClick={handleUpgrade}
                  disabled={upgrading}
                  className="w-full h-11 rounded-lg bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {upgrading ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <>
                      {billingInterval === "yearly" ? "Upgrade to Pro — $48/yr" : "Upgrade to Pro — $5/mo"}
                      <ArrowRight className="size-4" />
                    </>
                  )}
                </button>
                <p className="text-center text-[11px] text-muted-foreground">
                  Cancel anytime • Global cards, Apple Pay &amp; Google Pay via Dodo Payments
                </p>
              </div>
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
                <th className="text-center px-6 py-3 text-xs font-medium text-muted-foreground">Free ($0)</th>
                <th className="text-center px-6 py-3 text-xs font-medium text-muted-foreground">
                  {billingInterval === "yearly" ? "Pro ($48/yr)" : "Pro ($5/mo)"}
                </th>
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
