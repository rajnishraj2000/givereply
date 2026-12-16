"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Instagram, Plus, Trash2, CheckCircle2, XCircle, Crown, AlertCircle, RefreshCw } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { canAddAccount, getPlanConfig } from "@/lib/plans"
import Link from "next/link"

export default function AccountsPage() {
  const [workspaces, setWorkspaces] = useState<any[]>([])
  const [userPlan, setUserPlan] = useState("free")
  const [loading, setLoading] = useState(true)
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const searchParams = useSearchParams()

  useEffect(() => {
    // Check for callback status
    const success = searchParams.get("success")
    const error = searchParams.get("error")
    const detail = searchParams.get("detail")

    if (success === "connected") {
      setStatusMessage({ type: "success", text: "✅ Instagram account connected successfully!" })
      // Clean URL without reloading
      window.history.replaceState({}, "", "/dashboard/accounts")
    } else if (error) {
      setStatusMessage({ type: "error", text: `❌ Connection failed: ${error}${detail ? ` — ${detail}` : ""}` })
      window.history.replaceState({}, "", "/dashboard/accounts")
    }

    loadData()
  }, [searchParams])

  async function loadData() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    // Proactively refresh expiring tokens or mark already-expired ones inactive
    await fetch("/api/instagram/refresh", { method: "POST" }).catch(() => {})
    const { data: profile } = await supabase.from("users").select("plan").eq("id", user.id).maybeSingle()
    setUserPlan(profile?.plan || "free")
    const { data, error } = await supabase.from("workspaces").select("*").eq("user_id", user.id).order("created_at")
    console.log("[accounts] Loaded workspaces:", data?.length, "Error:", error?.message)
    setWorkspaces(data || [])
    setLoading(false)
  }

  function isWorkspaceExpired(ws: any): boolean {
    if (!ws.is_active) return true
    if (!ws.ig_token_expires_at) return false
    return new Date(ws.ig_token_expires_at).getTime() <= Date.now()
  }

  async function removeAccount(id: string) {
    if (!confirm("Remove this Instagram account? All automations for this account will stop.")) return
    const supabase = createClient()
    await supabase.from("workspaces").delete().eq("id", id)
    setWorkspaces(prev => prev.filter(w => w.id !== id))
  }

  function connectInstagram() {
    window.location.href = '/api/instagram/connect'
  }

  const plan = getPlanConfig(userPlan)
  const canAdd = canAddAccount(userPlan, workspaces.length)

  if (loading) {
    return <div className="flex min-h-[60vh] items-center justify-center"><div className="size-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
  }

  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 py-7 sm:px-8 lg:px-10">
      <header className="flex flex-col justify-between gap-5 border-b border-border pb-7 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Instagram Accounts</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Connect your Instagram Business or Creator accounts. {plan.maxAccounts === 1 ? "Free plan allows 1 account." : `Pro plan allows up to ${plan.maxAccounts} accounts.`}
          </p>
        </div>
      </header>

      {/* Status message from callback */}
      {statusMessage && (
        <div className={`mt-4 p-4 rounded-lg flex items-center gap-3 text-sm ${
          statusMessage.type === "success" 
            ? "bg-green-500/10 border border-green-500/20 text-green-400" 
            : "bg-red-500/10 border border-red-500/20 text-red-400"
        }`}>
          {statusMessage.type === "success" ? <CheckCircle2 className="size-5 shrink-0" /> : <AlertCircle className="size-5 shrink-0" />}
          <span>{statusMessage.text}</span>
          <button onClick={() => setStatusMessage(null)} className="ml-auto text-xs opacity-60 hover:opacity-100">Dismiss</button>
        </div>
      )}

      {/* Account Slots */}
      <div className="grid gap-4 mt-7 sm:grid-cols-2">
        {workspaces.map(ws => {
          const expired = isWorkspaceExpired(ws)
          return (
          <div key={ws.id} className={`glass-card p-5 group ${expired ? "border-destructive/50" : ""}`}>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="size-12 rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 flex items-center justify-center text-white font-bold">
                  {(ws.ig_username || "?").charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-sm font-semibold">@{ws.ig_username || ws.name}</h3>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    {!expired ? (
                      <><CheckCircle2 className="size-3 text-green-500" /><span className="text-[11px] text-green-500">Connected</span></>
                    ) : (
                      <><XCircle className="size-3 text-red-500" /><span className="text-[11px] text-red-500 font-medium">Token Expired — Reconnect Required</span></>
                    )}
                  </div>
                </div>
              </div>
              <button onClick={() => removeAccount(ws.id)} className="size-8 flex items-center justify-center rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all opacity-0 group-hover:opacity-100">
                <Trash2 className="size-4" />
              </button>
            </div>
            {expired && (
              <div className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 p-3 flex items-center justify-between gap-3">
                <p className="text-xs text-destructive">
                  Your 60-day Instagram token expired{ws.ig_token_expires_at ? ` on ${new Date(ws.ig_token_expires_at).toLocaleDateString()}` : ""}. Reconnect to resume DMs.
                </p>
                <button
                  onClick={connectInstagram}
                  className="shrink-0 inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-colors"
                >
                  <RefreshCw className="size-3" /> Reconnect
                </button>
              </div>
            )}
            <div className="mt-4 pt-4 border-t border-border grid grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-muted-foreground">DMs This Month</p>
                <p className="font-semibold mt-0.5">
                  {ws.dm_count_month || 0} / {plan.dmLimit === 0 ? "Unlimited" : plan.dmLimit.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Plan Status</p>
                <div className="mt-0.5">
                  {userPlan === "pro" ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-primary">
                      <Crown className="size-3.5" /> Pro (Unlimited)
                    </span>
                  ) : (
                    <span className="font-medium text-muted-foreground">Free Plan</span>
                  )}
                </div>
              </div>
            </div>
          </div>
          )
        })}

        {/* Add Account Slot */}
        {canAdd ? (
          <button onClick={connectInstagram} className="glass-card p-5 flex flex-col items-center justify-center min-h-[180px] hover:border-primary/30 transition-all group cursor-pointer">
            <div className="size-12 rounded-full border-2 border-dashed border-border group-hover:border-primary flex items-center justify-center transition-colors">
              <Plus className="size-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </div>
            <p className="text-sm font-medium mt-3">Connect Instagram Account</p>
            <p className="text-xs text-muted-foreground mt-1">Via secure Meta OAuth</p>
          </button>
        ) : (
          <div className="glass-card p-5 flex flex-col items-center justify-center min-h-[180px] relative">
            <Crown className="size-8 text-primary mb-3" />
            <p className="text-sm font-semibold">Account Limit Reached</p>
            <p className="text-xs text-muted-foreground mt-1 text-center">
              Free plan allows {plan.maxAccounts} account. Upgrade to Pro for {getPlanConfig("pro").maxAccounts} accounts.
            </p>
            <Link href="/dashboard/billing" className="mt-4 inline-flex h-8 items-center px-4 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90">
              Upgrade — $5/mo ($48/yr)
            </Link>
          </div>
        )}
      </div>

      {/* Setup Guide */}
      <div className="mt-10 glass-card p-6">
        <h2 className="text-sm font-semibold mb-4">📋 Setup Guide</h2>
        <div className="space-y-3 text-sm text-muted-foreground">
          <p>1. Ensure you have an <strong className="text-foreground">Instagram Business or Creator</strong> account.</p>
          <p>2. Click &quot;Connect Instagram Account&quot; to authorize directly via Instagram.</p>
          <p>3. Once connected, your automations will trigger automatically when followers comment on your posts.</p>
        </div>
      </div>
    </div>
  )
}
