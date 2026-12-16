"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, Zap, MessageSquare, Users, BarChart3, Plus, Crown, Send, TrendingUp, AlertTriangle } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { getDMUsagePercent, getPlanConfig } from "@/lib/plans"
import { formatNumber } from "@/lib/utils"

interface DashboardData {
  user: any
  workspaces: any[]
  automationCount: number
  activeAutomationCount: number
  totalDMsSent: number
  totalContacts: number
  recentContacts: any[]
  monthlyDMs: number
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboard()
  }, [])

  async function loadDashboard() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await fetch("/api/instagram/refresh", { method: "POST" }).catch(() => {})

    const { data: profile } = await supabase.from("users").select("*").eq("id", user.id).maybeSingle()
    const { data: workspaces } = await supabase.from("workspaces").select("*").eq("user_id", user.id)
    const { data: automations } = await supabase.from("automations").select("id, is_active").eq("user_id", user.id)
    const { data: contacts, count: totalContacts } = await supabase
      .from("contacts")
      .select("*", { count: "exact" })
      .order("last_seen_at", { ascending: false })
      .limit(5)

    const totalDMs = workspaces?.reduce((sum: number, w: any) => sum + (w.dm_count_month || 0), 0) || 0

    setData({
      user: profile || { plan: "free" },
      workspaces: workspaces || [],
      automationCount: automations?.length || 0,
      activeAutomationCount: automations?.filter((a: any) => a.is_active).length || 0,
      totalDMsSent: totalDMs,
      totalContacts: totalContacts || contacts?.length || 0,
      recentContacts: contacts || [],
      monthlyDMs: totalDMs,
    })
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="size-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!data) return null

  const plan = getPlanConfig(data.user?.plan || "free")
  const usagePercent = getDMUsagePercent(data.user?.plan || "free", data.monthlyDMs)
  const expiredWorkspaces = data.workspaces.filter((w: any) =>
    !w.is_active || (w.ig_token_expires_at && new Date(w.ig_token_expires_at).getTime() <= Date.now())
  )

  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 py-7 sm:px-8 lg:px-10">
      {expiredWorkspaces.length > 0 && (
        <div className="mb-6 rounded-xl border border-destructive/40 bg-destructive/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <AlertTriangle className="size-5 text-destructive shrink-0 mt-0.5 sm:mt-0" />
            <div>
              <p className="text-sm font-semibold text-destructive">Instagram Connection Expired</p>
              <p className="text-xs text-muted-foreground">
                Reconnect {expiredWorkspaces.map((w: any) => `@${w.ig_username || w.name}`).join(", ")} to resume automated comment replies and DMs.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/accounts"
            className="shrink-0 inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-colors w-fit"
          >
            Reconnect Account <ArrowRight className="size-3.5" />
          </Link>
        </div>
      )}
      {/* Header */}
      <header className="flex flex-col justify-between gap-5 border-b border-border pb-7 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-muted-foreground">
            Welcome back{data.user?.name ? `, ${data.user.name}` : ""}
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Dashboard</h1>
        </div>
        <Link
          href="/dashboard/automations/new"
          className="inline-flex h-10 w-fit items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-all glow-primary-hover"
        >
          <Plus className="size-4" /> New Automation
        </Link>
      </header>

      {/* Metrics Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-7">
        {[
          { label: "Automations", value: data.automationCount, sub: `${data.activeAutomationCount} active`, icon: Zap, color: "text-purple-400" },
          { label: "DMs Sent (Month)", value: data.monthlyDMs, sub: plan.dmLimit > 0 ? `of ${formatNumber(plan.dmLimit)} limit` : "unlimited", icon: MessageSquare, color: "text-blue-400" },
          { label: "Contacts", value: data.totalContacts, sub: "total collected", icon: Users, color: "text-green-400" },
          { label: "Accounts", value: data.workspaces.length, sub: `of ${plan.maxAccounts} max`, icon: BarChart3, color: "text-orange-400" },
        ].map(metric => (
          <div key={metric.label} className="glass-card p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-muted-foreground">{metric.label}</span>
              <metric.icon className={`size-4 ${metric.color}`} />
            </div>
            <p className="text-2xl font-bold tracking-tight">{formatNumber(metric.value)}</p>
            <p className="text-xs text-muted-foreground mt-1">{metric.sub}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 mt-7 lg:grid-cols-[1.7fr_0.8fr]">
        {/* Left: Recent Leads & Contacts */}
        <section className="glass-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold">Recent Leads & Contacts</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">Latest users engaged by your automations</p>
            </div>
            <Link href="/dashboard/contacts" className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors">
              View all <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-border">
            {data.recentContacts && data.recentContacts.length > 0 ? data.recentContacts.map((contact: any) => (
              <div key={contact.id} className="flex items-center gap-3 px-5 py-4 hover:bg-secondary/30 transition-colors">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
                  <Users className="size-4 text-primary" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {contact.ig_username ? `@${contact.ig_username}` : contact.name || "Instagram User"}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {contact.email || `${contact.total_interactions || 1} interaction(s)`}
                  </p>
                </div>
                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${
                  contact.is_follower ? "bg-green-500/10 text-green-500" : "bg-secondary text-muted-foreground"
                }`}>
                  {contact.is_follower ? "Follower" : "Lead"}
                </span>
              </div>
            )) : (
              <div className="flex min-h-52 flex-col items-center justify-center px-6 text-center">
                <span className="flex size-10 items-center justify-center rounded-lg bg-secondary">
                  <Users className="size-4 text-muted-foreground" />
                </span>
                <h3 className="mt-4 text-sm font-medium">No contacts yet</h3>
                <p className="mt-1 text-xs text-muted-foreground">Leads engaged by your automations will appear here.</p>
              </div>
            )}
          </div>
        </section>

        {/* Right: Sidebar cards */}
        <aside className="space-y-6">
          {/* Plan Usage */}
          <section className="glass-card p-5">
            <div className="flex items-center gap-3 mb-4">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10">
                <TrendingUp className="size-4 text-primary" />
              </span>
              <div>
                <h2 className="text-sm font-semibold">Plan Usage</h2>
                <p className="text-[11px] text-muted-foreground">
                  {plan.name === "free" ? "Free Plan" : "Pro Plan"} • {plan.dmLimit > 0 ? `${formatNumber(plan.dmLimit)} DMs/month` : "Unlimited DMs"}
                </p>
              </div>
            </div>
            {plan.dmLimit > 0 && (
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">{data.monthlyDMs} / {formatNumber(plan.dmLimit)} DMs used</span>
                  <span className="font-medium">{usagePercent}%</span>
                </div>
                <div className="h-2 rounded-full bg-secondary overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${usagePercent > 90 ? "bg-destructive" : usagePercent > 70 ? "bg-yellow-500" : "bg-primary"
                      }`}
                    style={{ width: `${usagePercent}%` }}
                  />
                </div>
              </div>
            )}
            {plan.dmLimit > 0 && usagePercent > 80 && (
              <p className="mt-3 text-[11px] text-yellow-500">⚠️ You&apos;re running low on DMs. Consider upgrading to Pro for unlimited.</p>
            )}
          </section>

          {/* Quick Actions */}
          <section className="glass-card p-5">
            <h2 className="text-sm font-semibold mb-4">Quick Actions</h2>
            <div className="space-y-2">
              <Link href="/dashboard/automations/new" className="flex items-center gap-3 h-10 px-3 rounded-lg text-sm hover:bg-secondary transition-colors">
                <Zap className="size-4 text-primary" /> Create Automation
              </Link>
              <Link href="/dashboard/accounts" className="flex items-center gap-3 h-10 px-3 rounded-lg text-sm hover:bg-secondary transition-colors">
                <BarChart3 className="size-4 text-blue-400" /> Connect Instagram
              </Link>
              <Link href="/dashboard/contacts" className="flex items-center gap-3 h-10 px-3 rounded-lg text-sm hover:bg-secondary transition-colors">
                <Users className="size-4 text-green-400" /> View Contacts
              </Link>
            </div>
          </section>

          {/* Upgrade CTA */}
          {data.user?.plan === "free" && (
            <section className="rounded-xl border border-zinc-800 dark:border-border bg-zinc-900 dark:bg-secondary text-white p-5">
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <Crown className="size-4 text-blue-400" />
                  <h2 className="text-sm font-semibold">Upgrade to Pro</h2>
                </div>
                <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-mono font-bold text-emerald-300">
                  Save 20% yearly
                </span>
              </div>
              <p className="text-xs leading-5 text-zinc-300 mb-4">
                Get unlimited DMs, follower gates, follow-up messages, and remove branding.
              </p>
              <Link href="/dashboard/billing" className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300">
                $5/month or $48/year <ArrowRight className="size-3.5" />
              </Link>
            </section>
          )}
        </aside>
      </div>
    </div>
  )
}
