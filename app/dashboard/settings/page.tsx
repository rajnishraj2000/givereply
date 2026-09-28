"use client"

import { useEffect, useState } from "react"
import { Settings as SettingsIcon, Copy, Check, Loader2, Trash2, AlertTriangle } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

export default function SettingsPage() {
  const [user, setUser] = useState<any>(null)
  const [name, setName] = useState("")
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [copied, setCopied] = useState(false)
  const [loading, setLoading] = useState(true)
  const [webhookUrl, setWebhookUrl] = useState("")

  useEffect(() => { 
    loadUser() 
    setWebhookUrl(`${window.location.origin}/api/instagram/webhook`)
  }, [])

  async function loadUser() {
    const supabase = createClient()
    const { data: { user: authUser } } = await supabase.auth.getUser()
    if (!authUser) return
    const { data: profile } = await supabase.from("users").select("*").eq("id", authUser.id).single()
    setUser(profile)
    setName(profile?.name || "")
    setLoading(false)
  }

  async function handleSave() {
    const trimmedName = name.trim()
    if (trimmedName.length < 2) {
      alert("Name must be at least 2 characters")
      return
    }
    if (trimmedName.length > 50) {
      alert("Name must be less than 50 characters")
      return
    }
    if (!/^[a-zA-Z\s.'-]+$/.test(trimmedName)) {
      alert("Name can only contain letters, spaces, dots, hyphens, and apostrophes")
      return
    }

    setSaving(true)
    try {
      const supabase = createClient()
      const { error } = await supabase.from("users").update({ name: trimmedName, updated_at: new Date().toISOString() }).eq("id", user.id)
      
      if (error) {
        console.error("Failed to update profile:", error)
        alert(`Failed to save: ${error.message}`)
      } else {
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
      }
    } catch (err) {
      console.error("Unexpected error saving profile:", err)
      alert("An unexpected error occurred.")
    } finally {
      setSaving(false)
    }
  }

  function copyWebhookUrl() {
    navigator.clipboard.writeText(webhookUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function handleDeleteAccount() {
    if (!confirm("Are you sure you want to delete your account? This action cannot be undone. All your data, automations, and contacts will be permanently deleted.")) return
    const confirmationText = prompt("This is your last chance. Type DELETE below to confirm.")
    if (confirmationText !== "DELETE") return
    
    try {
      const res = await fetch("/api/auth/delete-account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation: "DELETE" })
      })
      
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      
      const supabase = createClient()
      await supabase.auth.signOut()
      window.location.href = "/"
    } catch (err: any) {
      alert(err.message || "Failed to delete account")
    }
  }

  if (loading) {
    return <div className="flex min-h-[60vh] items-center justify-center"><div className="size-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-7 sm:px-8 lg:px-10">
      <header className="border-b border-border pb-7">
        <h1 className="text-3xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage your account settings and webhook configuration.</p>
      </header>

      <div className="space-y-8 mt-7">
        {/* Profile */}
        <section className="glass-card p-6 space-y-5">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <SettingsIcon className="size-4 text-primary" /> Profile
          </h2>
          <div className="space-y-2">
            <label className="text-sm font-medium">Full Name</label>
            <input value={name} onChange={e => setName(e.target.value)} className="w-full h-11 rounded-lg border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Email</label>
            <input value={user?.email || ""} disabled className="w-full h-11 rounded-lg border border-input bg-secondary/50 px-4 text-sm text-muted-foreground" />
            <p className="text-[11px] text-muted-foreground">Email cannot be changed.</p>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Plan</label>
            <input value={user?.plan === "pro" ? "Pro — ₹299/month" : "Free"} disabled className="w-full h-11 rounded-lg border border-input bg-secondary/50 px-4 text-sm text-muted-foreground" />
          </div>
          <button
            onClick={handleSave}
            disabled={saving}
            className="h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium flex items-center gap-2 hover:bg-primary/90 disabled:opacity-50 transition-all"
          >
            {saving ? <Loader2 className="size-4 animate-spin" /> : saved ? <><Check className="size-4" /> Saved!</> : "Save Changes"}
          </button>
        </section>

        {/* Webhook URL */}
        <section className="glass-card p-6 space-y-5">
          <h2 className="text-sm font-semibold">🔗 Webhook URL</h2>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Copy this URL and paste it into your Meta App Dashboard under Webhooks → Instagram → Callback URL.
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex-1 h-11 rounded-lg border border-input bg-secondary/50 px-4 flex items-center text-xs font-mono overflow-x-auto whitespace-nowrap scrollbar-hide">
              {webhookUrl}
            </div>
            <button onClick={copyWebhookUrl} className="h-11 px-4 rounded-lg border border-border flex items-center justify-center gap-2 text-sm font-medium hover:bg-secondary transition-colors shrink-0">
              {copied ? <><Check className="size-4 text-green-500" /> Copied</> : <><Copy className="size-4" /> Copy</>}
            </button>
          </div>
          <div className="text-xs text-muted-foreground space-y-1">
            <p><strong>Verify Token:</strong> Set this in your <code className="bg-secondary px-1.5 py-0.5 rounded">.env</code> as <code className="bg-secondary px-1.5 py-0.5 rounded">INSTAGRAM_WEBHOOK_VERIFY_TOKEN</code></p>
            <p><strong>Subscribed Fields:</strong> messages, messaging_postbacks, comments</p>
          </div>
        </section>

        {/* Danger Zone */}
        <section className="rounded-xl border-2 border-destructive/20 p-6 space-y-4">
          <h2 className="text-sm font-semibold text-destructive flex items-center gap-2">
            <AlertTriangle className="size-4" /> Danger Zone
          </h2>
          <p className="text-xs text-muted-foreground">
            Permanently delete your account and all associated data. This action cannot be undone.
          </p>
          <button onClick={handleDeleteAccount} className="h-10 px-4 rounded-lg border border-destructive text-destructive text-sm font-medium flex items-center gap-2 hover:bg-destructive/10 transition-colors">
            <Trash2 className="size-4" /> Delete Account
          </button>
        </section>
      </div>
    </div>
  )
}
