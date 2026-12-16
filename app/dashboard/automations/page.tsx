"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Plus, Zap, ToggleLeft, ToggleRight, MessageSquare, Trash2, MoreVertical } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { timeAgo } from "@/lib/utils"

export default function AutomationsPage() {
  const [automations, setAutomations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadAutomations() }, [])

  async function loadAutomations() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase.from("automations").select("*").eq("user_id", user.id).order("created_at", { ascending: false })
    setAutomations(data || [])
    setLoading(false)
  }

  async function toggleAutomation(id: string, currentState: boolean) {
    const res = await fetch("/api/automations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, is_active: !currentState }),
    })
    if (res.ok) {
      setAutomations(prev => prev.map(a => a.id === id ? { ...a, is_active: !currentState } : a))
    }
  }

  async function deleteAutomation(id: string) {
    if (!confirm("Delete this automation?")) return
    const res = await fetch(`/api/automations?id=${encodeURIComponent(id)}`, { method: "DELETE" })
    if (res.ok) {
      setAutomations(prev => prev.filter(a => a.id !== id))
    }
  }

  if (loading) {
    return <div className="flex min-h-[60vh] items-center justify-center"><div className="size-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
  }

  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 py-7 sm:px-8 lg:px-10">
      <header className="flex flex-col justify-between gap-5 border-b border-border pb-7 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Automations</h1>
          <p className="mt-1 text-sm text-muted-foreground">Create keyword-triggered DM automations for your posts and reels.</p>
        </div>
        <Link href="/dashboard/automations/new" className="inline-flex h-10 w-fit items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-all glow-primary-hover">
          <Plus className="size-4" /> New Automation
        </Link>
      </header>

      {automations.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
          <div className="size-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-5">
            <Zap className="size-8 text-primary" />
          </div>
          <h2 className="text-xl font-semibold">No automations yet</h2>
          <p className="text-sm text-muted-foreground mt-2 max-w-sm">Create your first automation to start sending DMs automatically when people comment on your posts.</p>
          <Link href="/dashboard/automations/new" className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-all">
            <Plus className="size-4" /> Create First Automation
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 mt-7 sm:grid-cols-2 lg:grid-cols-3">
          {automations.map(automation => (
            <div key={automation.id} className="glass-card p-5 relative group">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`size-10 rounded-xl flex items-center justify-center ${automation.is_active ? "bg-primary/10" : "bg-secondary"}`}>
                    <Zap className={`size-5 ${automation.is_active ? "text-primary" : "text-muted-foreground"}`} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold">{automation.name}</h3>
                    <p className="text-[11px] text-muted-foreground capitalize">{automation.trigger_source} • {automation.trigger_type}</p>
                  </div>
                </div>
                <button
                  onClick={() => toggleAutomation(automation.id, automation.is_active)}
                  className={`transition-colors ${automation.is_active ? "text-primary" : "text-muted-foreground"}`}
                  title={automation.is_active ? "Disable" : "Enable"}
                >
                  {automation.is_active ? <ToggleRight className="size-6" /> : <ToggleLeft className="size-6" />}
                </button>
              </div>

              {/* Keywords / Trigger Condition */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                {automation.trigger_type === "any" ? (
                  <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 border border-primary/20 text-primary px-2 py-0.5 text-[10px] font-semibold">
                    <Zap className="size-2.5" /> Any comment
                  </span>
                ) : (
                  <>
                    {(automation.trigger_keywords || []).slice(0, 3).map((kw: string) => (
                      <span key={kw} className="inline-flex items-center rounded-md bg-secondary px-2 py-0.5 text-[10px] font-medium">{kw}</span>
                    ))}
                    {(automation.trigger_keywords?.length || 0) > 3 && (
                      <span className="text-[10px] text-muted-foreground">+{automation.trigger_keywords.length - 3} more</span>
                    )}
                  </>
                )}
                {automation.trigger_post_ids && automation.trigger_post_ids.length > 0 && (
                  <span className="inline-flex items-center rounded-md bg-secondary text-muted-foreground px-2 py-0.5 text-[10px] font-medium">
                    🎯 Specific Post
                  </span>
                )}
              </div>

              {/* Message preview */}
              <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2 mb-4">
                {automation.response_message || "No message set"}
              </p>

              {/* Stats & Actions */}
              <div className="flex items-center justify-between pt-3 border-t border-border">
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><MessageSquare className="size-3" /> {automation.total_sent || 0} sent</span>
                  <span>{timeAgo(automation.created_at)}</span>
                </div>
                <button onClick={() => deleteAutomation(automation.id)} className="size-7 flex items-center justify-center rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all opacity-0 group-hover:opacity-100">
                  <Trash2 className="size-3.5" />
                </button>
              </div>

              {/* Pro badges */}
              <div className="flex gap-1.5 mt-3">
                {automation.require_follow && (
                  <span className="inline-flex items-center rounded-full bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 text-[9px] font-medium text-purple-400">Follow Gate</span>
                )}
                {automation.follow_up_steps && JSON.parse(JSON.stringify(automation.follow_up_steps)).length > 0 && (
                  <span className="inline-flex items-center rounded-full bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 text-[9px] font-medium text-blue-400">Follow-Up</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
