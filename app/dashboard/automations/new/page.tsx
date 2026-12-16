"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Save, Loader2, Crown, Plus, Trash2, Clock, Send, Shield, Eye, X } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { canUseFollowGate, canUseFollowUp } from "@/lib/plans"

export default function NewAutomationPage() {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [userPlan, setUserPlan] = useState("free")
  const [workspaces, setWorkspaces] = useState<any[]>([])
  const [showMobilePreview, setShowMobilePreview] = useState(false)

  // Form state
  const [name, setName] = useState("")
  const [workspaceId, setWorkspaceId] = useState("")
  const [triggerSource, setTriggerSource] = useState("comment")
  const [triggerType, setTriggerType] = useState("keyword")
  const [targetPostType, setTargetPostType] = useState<"all" | "specific">("all")
  const [selectedPostId, setSelectedPostId] = useState("")
  const [posts, setPosts] = useState<any[]>([])
  const [loadingPosts, setLoadingPosts] = useState(false)
  const [keywords, setKeywords] = useState("")
  const [responseMessage, setResponseMessage] = useState("")
  const [includeLink, setIncludeLink] = useState(false)
  const [linkUrl, setLinkUrl] = useState("")
  const [requireFollow, setRequireFollow] = useState(false)
  const [followUpSteps, setFollowUpSteps] = useState<Array<{ delay_minutes: number; message: string }>>([])

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    if (workspaceId && targetPostType === "specific" && posts.length === 0) {
      loadPosts(workspaceId)
    }
  }, [workspaceId, targetPostType])

  async function loadPosts(wsId: string) {
    if (!wsId) return
    setLoadingPosts(true)
    try {
      const res = await fetch(`/api/instagram/media?workspace_id=${wsId}`)
      const data = await res.json()
      setPosts(data.posts || [])
      if (data.posts && data.posts.length > 0 && !selectedPostId) {
        setSelectedPostId(data.posts[0].id)
      }
    } catch (err) {
      console.error("Failed to load posts:", err)
    } finally {
      setLoadingPosts(false)
    }
  }

  async function loadData() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data: profile } = await supabase.from("users").select("plan").eq("id", user.id).maybeSingle()
    const plan = profile?.plan || "free"
    setUserPlan(plan)
    if (canUseFollowGate(plan)) {
      setRequireFollow(true)
    }
    const { data: ws } = await supabase.from("workspaces").select("*").eq("user_id", user.id)
    setWorkspaces(ws || [])
    if (ws && ws.length > 0) setWorkspaceId(ws[0].id)
  }

  async function handleSave() {
    const hasKeywords = triggerType === "any" || keywords.trim().length > 0
    if (!name || !workspaceId || !hasKeywords || !responseMessage) return
    if (triggerSource === "comment" && targetPostType === "specific" && !selectedPostId) {
      alert("Please select a post to monitor.")
      return
    }
    setSaving(true)
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const keywordArray = triggerType === "any"
        ? []
        : keywords.split(",").map(k => k.trim()).filter(Boolean)

      const triggerPostIds = (triggerSource === "comment" && targetPostType === "specific" && selectedPostId)
        ? [selectedPostId]
        : []

      const res = await fetch("/api/automations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspace_id: workspaceId,
          name,
          trigger_source: triggerSource,
          trigger_type: triggerType,
          trigger_keywords: keywordArray,
          trigger_post_ids: triggerPostIds,
          response_message: responseMessage,
          include_link: includeLink,
          link_url: linkUrl || null,
          require_follow: requireFollow && canUseFollowGate(userPlan),
          follow_up_steps: canUseFollowUp(userPlan) ? followUpSteps : [],
          is_active: true,
        }),
      })

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        console.error("Failed to save automation:", errData)
        alert(`Error saving automation: ${errData.error || res.statusText}`)
        return
      }

      router.push("/dashboard/automations")
    } catch (err: any) {
      console.error("Failed to save automation:", err)
      alert(`Error saving automation: ${err?.message || "Unknown error"}`)
    } finally {
      setSaving(false)
    }
  }

  const addFollowUp = () => {
    setFollowUpSteps(prev => [...prev, { delay_minutes: 60, message: "" }])
  }

  const removeFollowUp = (index: number) => {
    setFollowUpSteps(prev => prev.filter((_, i) => i !== index))
  }

  const updateFollowUp = (index: number, field: string, value: any) => {
    setFollowUpSteps(prev => prev.map((step, i) => i === index ? { ...step, [field]: value } : step))
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-5 pt-7 pb-32 sm:px-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link href="/dashboard/automations" className="size-9 flex items-center justify-center rounded-lg border border-border hover:bg-secondary transition-colors">
          <ArrowLeft className="size-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">New Automation</h1>
          <p className="text-sm text-muted-foreground">Set up a keyword trigger and automatic DM response</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_300px] gap-8">
        {/* Left: Form */}
        <div className="space-y-8">
          {/* Basic Info */}
          <section className="glass-card p-6 space-y-5">
            <h2 className="text-sm font-semibold flex items-center gap-2"><Send className="size-4 text-primary" /> Basic Info</h2>
            <div className="space-y-2">
              <label className="text-sm font-medium">Automation Name</label>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g., Free Guide Giveaway" className="w-full h-11 rounded-lg border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Instagram Account</label>
              <select value={workspaceId} onChange={e => setWorkspaceId(e.target.value)} className="w-full h-11 rounded-lg border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                {workspaces.length === 0 && <option value="">No accounts connected</option>}
                {workspaces.map(ws => (
                  <option key={ws.id} value={ws.id}>@{ws.ig_username || ws.name}</option>
                ))}
              </select>
              {workspaces.length === 0 && (
                <Link href="/dashboard/accounts" className="text-xs text-primary hover:underline">Connect an Instagram account first →</Link>
              )}
            </div>
          </section>

          {/* Trigger Config */}
          <section className="glass-card p-6 space-y-5">
            <h2 className="text-sm font-semibold flex items-center gap-2"><Shield className="size-4 text-primary" /> Trigger</h2>
            <div className="space-y-2">
              <label className="text-sm font-medium">Trigger Source</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: "comment", label: "Comment" },
                  { value: "dm", label: "DM Keyword" },
                  { value: "story", label: "Story Reply" },
                ].map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setTriggerSource(opt.value)}
                    className={`h-10 rounded-lg border text-sm font-medium transition-all ${
                      triggerSource === opt.value ? "border-primary bg-primary/10 text-primary" : "border-input hover:bg-secondary"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Post Target Selector (Only for Comments) */}
            {triggerSource === "comment" && (
              <div className="space-y-3 pt-3 border-t border-border/50">
                <label className="text-sm font-medium">Which posts to monitor?</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTargetPostType("all")}
                    className={`p-3 rounded-lg border text-left transition-all ${
                      targetPostType === "all"
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-input hover:bg-secondary text-muted-foreground"
                    }`}
                  >
                    <p className="text-xs font-semibold text-foreground">All Posts & Reels</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">Triggers on any post across your account</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setTargetPostType("specific")
                      if (workspaceId && posts.length === 0) loadPosts(workspaceId)
                    }}
                    className={`p-3 rounded-lg border text-left transition-all ${
                      targetPostType === "specific"
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-input hover:bg-secondary text-muted-foreground"
                    }`}
                  >
                    <p className="text-xs font-semibold text-foreground">Specific Post / Reel</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">Only triggers when commented on this post</p>
                  </button>
                </div>

                {targetPostType === "specific" && (
                  <div className="mt-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium text-muted-foreground">Select a Post or Reel</label>
                      <button
                        type="button"
                        onClick={() => workspaceId && loadPosts(workspaceId)}
                        className="text-[11px] text-primary hover:underline flex items-center gap-1"
                      >
                        Refresh Posts
                      </button>
                    </div>

                    {loadingPosts ? (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground p-4 bg-secondary/50 rounded-lg">
                        <Loader2 className="size-4 animate-spin text-primary" /> Loading recent posts from Instagram...
                      </div>
                    ) : posts.length === 0 ? (
                      <p className="text-xs text-muted-foreground p-3 rounded-lg bg-secondary">
                        No recent posts found or still loading. Ensure your account is connected and has published media.
                      </p>
                    ) : (
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 max-h-56 overflow-y-auto p-1 border border-border/50 rounded-lg">
                        {posts.map(post => (
                          <div
                            key={post.id}
                            onClick={() => setSelectedPostId(post.id)}
                            className={`cursor-pointer rounded-lg border overflow-hidden transition-all relative aspect-square flex flex-col justify-end p-1.5 ${
                              selectedPostId === post.id
                                ? "ring-2 ring-primary border-primary shadow-md"
                                : "border-border hover:border-muted-foreground/50 opacity-80 hover:opacity-100"
                            }`}
                          >
                            {(post.thumbnail_url || post.media_url) ? (
                              <img
                                src={post.thumbnail_url || post.media_url}
                                alt={post.caption || "Instagram media"}
                                className="absolute inset-0 size-full object-cover"
                              />
                            ) : (
                              <div className="absolute inset-0 bg-secondary flex items-center justify-center text-[10px] text-muted-foreground p-1 text-center">
                                {post.media_type || "Post"}
                              </div>
                            )}
                            {selectedPostId === post.id && (
                              <div className="absolute top-1.5 right-1.5 size-4 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-[10px] font-bold">
                                ✓
                              </div>
                            )}
                            <div className="relative z-10 bg-black/70 backdrop-blur-xs rounded px-1 py-0.5 text-[9px] text-white truncate max-w-full">
                              {post.caption || post.media_type || "Post"}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Trigger Match Type: Keyword vs Any Comment */}
            <div className="space-y-3 pt-3 border-t border-border/50">
              <label className="text-sm font-medium">When should this trigger?</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTriggerType("keyword")}
                  className={`p-3 rounded-lg border text-left transition-all ${
                    triggerType === "keyword"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-input hover:bg-secondary text-muted-foreground"
                  }`}
                >
                  <p className="text-xs font-semibold text-foreground">Specific Keyword(s)</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">e.g., &ldquo;LINK&rdquo;, &ldquo;GUIDE&rdquo;, &ldquo;PRICE&rdquo;</p>
                </button>

                <button
                  type="button"
                  onClick={() => setTriggerType("any")}
                  className={`p-3 rounded-lg border text-left transition-all ${
                    triggerType === "any"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-input hover:bg-secondary text-muted-foreground"
                  }`}
                >
                  <p className="text-xs font-semibold text-foreground flex items-center gap-1">
                    ⚡ Any Comment / Text
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">Users comment anything to get a DM</p>
                </button>
              </div>

              {triggerType === "keyword" ? (
                <div className="space-y-2 mt-2">
                  <label className="text-xs font-medium text-muted-foreground">Trigger Keywords</label>
                  <input
                    value={keywords}
                    onChange={e => setKeywords(e.target.value)}
                    placeholder="LINK, link, price, guide (comma-separated)"
                    className="w-full h-11 rounded-lg border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  <p className="text-[11px] text-muted-foreground">Separate multiple keywords with commas. Case-insensitive matching.</p>
                </div>
              ) : (
                <div className="p-3.5 rounded-lg bg-primary/5 border border-primary/20 text-xs text-foreground/80 flex items-start gap-2.5">
                  <span className="text-base leading-none">💬</span>
                  <div>
                    <p className="font-semibold text-foreground text-xs">Comment anything to get a DM</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      Any follower or viewer who leaves any comment {targetPostType === "specific" ? "on the selected post" : "on your posts"} will automatically receive the DM!
                    </p>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Response Config */}
          <section className="glass-card p-6 space-y-5">
            <h2 className="text-sm font-semibold flex items-center gap-2"><Send className="size-4 text-primary" /> Response Message</h2>
            <div className="space-y-2">
              <label className="text-sm font-medium">DM Message</label>
              <textarea
                value={responseMessage}
                onChange={e => setResponseMessage(e.target.value)}
                placeholder="Hey! 🎉 Thanks for your interest! Here's your free guide..."
                rows={4}
                className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
              />
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIncludeLink(!includeLink)}
                className={`size-5 rounded border flex items-center justify-center transition-colors ${includeLink ? "bg-primary border-primary text-white" : "border-input"}`}
              >
                {includeLink && <span className="text-xs">✓</span>}
              </button>
              <label className="text-sm font-medium cursor-pointer" onClick={() => setIncludeLink(!includeLink)}>Include a link</label>
            </div>
            {includeLink && (
              <input value={linkUrl} onChange={e => setLinkUrl(e.target.value)} placeholder="https://yourlink.com" className="w-full h-11 rounded-lg border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            )}
          </section>

          {/* Follow Gate (Pro) */}
          <section className="glass-card p-6 space-y-5 relative">
            {!canUseFollowGate(userPlan) && (
              <div className="absolute inset-0 bg-background/80 backdrop-blur-sm rounded-[var(--radius)] flex items-center justify-center z-10">
                <div className="text-center">
                  <Crown className="size-6 text-primary mx-auto mb-2" />
                  <p className="text-sm font-semibold">Pro Feature</p>
                  <p className="text-xs text-muted-foreground mt-1">Upgrade to Pro ($5/mo or $48/yr) to unlock follow gates</p>
                  <Link href="/dashboard/billing" className="mt-3 inline-flex h-8 items-center px-4 rounded-lg bg-primary text-primary-foreground text-xs font-medium">Upgrade</Link>
                </div>
              </div>
            )}
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <Shield className="size-4 text-primary" /> Follower Gate
              <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-[9px] font-semibold text-primary ml-1">PRO</span>
            </h2>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setRequireFollow(!requireFollow)}
                className={`size-5 rounded border flex items-center justify-center transition-colors ${requireFollow ? "bg-primary border-primary text-white" : "border-input"}`}
              >
                {requireFollow && <span className="text-xs">✓</span>}
              </button>
              <div>
                <label className="text-sm font-medium cursor-pointer" onClick={() => setRequireFollow(!requireFollow)}>Require follow before sending DM</label>
                <p className="text-[11px] text-muted-foreground">Users must follow your account to receive the content. Grows your followers.</p>
              </div>
            </div>
          </section>

          {/* Follow-Up Messages (Pro) */}
          <section className="glass-card p-6 space-y-5 relative">
            {!canUseFollowUp(userPlan) && (
              <div className="absolute inset-0 bg-background/80 backdrop-blur-sm rounded-[var(--radius)] flex items-center justify-center z-10">
                <div className="text-center">
                  <Crown className="size-6 text-primary mx-auto mb-2" />
                  <p className="text-sm font-semibold">Pro Feature</p>
                  <p className="text-xs text-muted-foreground mt-1">Upgrade to Pro ($5/mo or $48/yr) to unlock follow-up messages</p>
                  <Link href="/dashboard/billing" className="mt-3 inline-flex h-8 items-center px-4 rounded-lg bg-primary text-primary-foreground text-xs font-medium">Upgrade</Link>
                </div>
              </div>
            )}
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold flex items-center gap-2">
                <Clock className="size-4 text-primary" /> Follow-Up Messages
                <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-[9px] font-semibold text-primary ml-1">PRO</span>
              </h2>
              <button onClick={addFollowUp} className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-border text-xs font-medium hover:bg-secondary transition-colors">
                <Plus className="size-3" /> Add Step
              </button>
            </div>
            {followUpSteps.length === 0 ? (
              <p className="text-xs text-muted-foreground">No follow-up messages. Add a step to send delayed messages after the initial DM.</p>
            ) : (
              <div className="space-y-4">
                {followUpSteps.map((step, i) => (
                  <div key={i} className="rounded-lg border border-border p-4 space-y-3 relative">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-muted-foreground">Step {i + 1}</span>
                      <button onClick={() => removeFollowUp(i)} className="size-6 flex items-center justify-center rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10">
                        <Trash2 className="size-3" />
                      </button>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-medium flex items-center gap-1.5"><Clock className="size-3" /> Delay</label>
                      <select
                        value={step.delay_minutes}
                        onChange={e => updateFollowUp(i, "delay_minutes", Number(e.target.value))}
                        className="w-full h-9 rounded-lg border border-input bg-background px-3 text-xs"
                      >
                        <option value={30}>30 minutes</option>
                        <option value={60}>1 hour</option>
                        <option value={180}>3 hours</option>
                        <option value={360}>6 hours</option>
                        <option value={720}>12 hours</option>
                        <option value={1440}>24 hours</option>
                        <option value={2880}>48 hours</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-medium">Message</label>
                      <textarea
                        value={step.message}
                        onChange={e => updateFollowUp(i, "message", e.target.value)}
                        placeholder="Hey! Just checking in — did you get a chance to check out the guide?"
                        rows={2}
                        className="w-full rounded-lg border border-input bg-background px-3 py-2 text-xs resize-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right: Phone Preview */}
        <div className="hidden lg:block lg:sticky lg:top-6 lg:self-start">
          <div className="flex items-center justify-between mb-3 px-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Live Preview</p>
            <span className="text-[10px] text-muted-foreground/80 bg-secondary/80 px-2 py-0.5 rounded-full font-medium">Interactive</span>
          </div>
          <PhonePreview
            username={workspaces.find(w => w.id === workspaceId)?.ig_username || "your_brand"}
            triggerType={triggerType}
            keywords={keywords}
            requireFollow={requireFollow}
            responseMessage={responseMessage}
            includeLink={includeLink}
            linkUrl={linkUrl}
            followUpSteps={followUpSteps}
          />
        </div>
      </div>

      {/* Mobile Floating Preview Button */}
      <div className="lg:hidden fixed bottom-20 right-5 z-30">
        <button
          type="button"
          onClick={() => setShowMobilePreview(true)}
          className="flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-4 py-2.5 shadow-xl text-xs font-semibold hover:scale-105 active:scale-95 transition-all glow-primary"
        >
          <Eye className="size-4" />
          <span>Preview</span>
        </button>
      </div>

      {/* Mobile Preview Modal */}
      {showMobilePreview && (
        <div className="fixed inset-0 z-50 lg:hidden flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-xs flex flex-col items-center max-h-[90vh]">
            <div className="w-full flex items-center justify-between mb-3 px-2">
              <p className="text-xs font-semibold text-white uppercase tracking-wider">Live Preview</p>
              <button
                type="button"
                onClick={() => setShowMobilePreview(false)}
                className="size-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
                aria-label="Close preview"
              >
                <X className="size-4" />
              </button>
            </div>
            <PhonePreview
              username={workspaces.find(w => w.id === workspaceId)?.ig_username || "your_brand"}
              triggerType={triggerType}
              keywords={keywords}
              requireFollow={requireFollow}
              responseMessage={responseMessage}
              includeLink={includeLink}
              linkUrl={linkUrl}
              followUpSteps={followUpSteps}
            />
          </div>
        </div>
      )}

      {/* Save bar */}
      <div className="fixed bottom-0 left-0 right-0 md:left-64 border-t border-border bg-background/95 backdrop-blur-sm px-6 py-4 z-40">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <p className="text-xs text-muted-foreground hidden sm:block">Fill in all required fields to save</p>
          <div className="flex items-center gap-3 ml-auto">
            <Link href="/dashboard/automations" className="h-10 px-4 rounded-lg border border-border flex items-center text-sm font-medium hover:bg-secondary transition-colors">Cancel</Link>
            <button
              onClick={handleSave}
              disabled={saving || !name || !workspaceId || !responseMessage || (triggerType !== "any" && !keywords.trim())}
              className="h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium flex items-center gap-2 hover:bg-primary/90 disabled:opacity-50 transition-all glow-primary-hover"
            >
              {saving ? <Loader2 className="size-4 animate-spin" /> : <><Save className="size-4" /> Save Automation</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function PhonePreview({
  username,
  triggerType,
  keywords,
  requireFollow,
  responseMessage,
  includeLink,
  linkUrl,
  followUpSteps,
}: {
  username: string
  triggerType: string
  keywords: string
  requireFollow: boolean
  responseMessage: string
  includeLink: boolean
  linkUrl: string
  followUpSteps: Array<{ delay_minutes: number; message: string }>
}) {
  return (
    <div className="phone-mockup mx-auto">
      <div className="phone-notch shrink-0" />

      {/* Instagram Header (pinned at top of phone) */}
      <div className="px-3.5 pt-2 pb-2.5 border-b border-border/80 shrink-0 bg-card/95 backdrop-blur-sm">
        <div className="flex items-center gap-2.5">
          <div className="size-7 rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 shrink-0 ring-1 ring-white/10" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold truncate leading-tight">{username}</p>
            <p className="text-[10px] text-muted-foreground leading-tight flex items-center gap-1 mt-0.5">
              <span className="size-1.5 rounded-full bg-emerald-500 inline-block animate-pulse" /> Active now
            </p>
          </div>
        </div>
      </div>

      {/* Chat messages area - SCROLLABLE with smooth thin scrollbar */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 phone-messages-scroll">
        {/* User comment */}
        <div className="flex justify-end">
          <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-primary text-primary-foreground px-3 py-2 text-[11px] shadow-sm">
            💬 &ldquo;{triggerType === "any" ? "Loved this! Amazing reel 🔥" : (keywords.split(",")[0]?.trim() || "LINK")}&rdquo;
          </div>
        </div>

        {/* Follow gate */}
        {requireFollow && (
          <div className="flex justify-start">
            <div className="max-w-[85%] rounded-2xl rounded-bl-sm bg-secondary border border-border/50 px-3 py-2 text-[11px] shadow-sm">
              <p className="font-medium mb-1 flex items-center gap-1">Before you lose me 🔒</p>
              <p className="text-muted-foreground text-[10px] leading-snug">Follow to unlock this content!</p>
              <div className="mt-2 flex gap-1.5">
                <span className="rounded-md bg-primary/20 text-primary px-2 py-0.5 text-[9px] font-medium">Follow</span>
                <span className="rounded-md bg-primary/20 text-primary px-2 py-0.5 text-[9px] font-medium">I Followed ✅</span>
              </div>
            </div>
          </div>
        )}

        {/* Bot response */}
        <div className="flex justify-start">
          <div className="max-w-[85%] rounded-2xl rounded-bl-sm bg-secondary text-secondary-foreground px-3 py-2 text-[11px] leading-relaxed break-words whitespace-pre-wrap shadow-sm">
            {responseMessage || "Your automated message will appear here..."}
          </div>
        </div>

        {/* Link */}
        {includeLink && linkUrl && (
          <div className="flex justify-start">
            <div className="max-w-[85%] rounded-2xl rounded-bl-sm bg-secondary border border-primary/20 px-3 py-2 text-[11px] shadow-sm">
              🔗 <span className="text-primary underline break-all">{linkUrl}</span>
            </div>
          </div>
        )}

        {/* Follow-up preview */}
        {followUpSteps.map((step, i) => (
          <div key={i} className="flex justify-start opacity-75">
            <div className="max-w-[85%] rounded-2xl rounded-bl-sm bg-secondary/80 border border-border/40 px-3 py-2 text-[11px] shadow-sm">
              <p className="text-[9px] text-muted-foreground mb-1 font-medium">
                ⏰ {step.delay_minutes >= 60 ? `${step.delay_minutes / 60}h` : `${step.delay_minutes}m`} later
              </p>
              <p className="break-words whitespace-pre-wrap text-[11px]">{step.message || "Follow-up message..."}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Instagram DM input mockup at bottom of phone */}
      <div className="px-3 py-2 border-t border-border/60 shrink-0 bg-card/90">
        <div className="flex items-center gap-2 rounded-full bg-secondary/70 px-3 py-1.5 text-[11px] text-muted-foreground">
          <span className="truncate flex-1">Message...</span>
          <Send className="size-3 text-muted-foreground/60 shrink-0" />
        </div>
      </div>
    </div>
  )
}

