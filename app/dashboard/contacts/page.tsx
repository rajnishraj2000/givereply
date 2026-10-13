"use client"

import { useEffect, useState } from "react"
import { Users, Search, Download, ChevronLeft, ChevronRight, UserCheck, UserX } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { timeAgo } from "@/lib/utils"

export default function ContactsPage() {
  const [contacts, setContacts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(0)
  const perPage = 25

  useEffect(() => { loadContacts() }, [page])

  async function loadContacts() {
    setLoading(true)
    const supabase = createClient()
    const { data } = await supabase.from("contacts").select("*").order("last_seen_at", { ascending: false }).range(page * perPage, (page + 1) * perPage - 1)
    setContacts(data || [])
    setLoading(false)
  }

  function exportCSV() {
    const headers = ["Username", "Email", "Follower", "Interactions", "First Seen", "Last Seen"]
    const rows = contacts.map(c => [
      c.ig_username || "",
      c.email || "",
      c.is_follower ? "Yes" : "No",
      c.total_interactions || 0,
      c.first_seen_at || "",
      c.last_seen_at || "",
    ])
    const csv = [headers.join(","), ...rows.map(r => r.join(","))].join("\n")
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `autodm-contacts-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const filtered = search ? contacts.filter(c => c.ig_username?.toLowerCase().includes(search.toLowerCase()) || c.email?.toLowerCase().includes(search.toLowerCase())) : contacts

  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 py-7 sm:px-8 lg:px-10">
      <header className="flex flex-col justify-between gap-5 border-b border-border pb-7 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Contacts</h1>
          <p className="mt-1 text-sm text-muted-foreground">People who interacted with your automations. Export to CSV anytime.</p>
        </div>
        <button onClick={exportCSV} className="inline-flex h-10 w-fit items-center gap-2 rounded-lg border border-border px-4 text-sm font-medium hover:bg-secondary transition-colors">
          <Download className="size-4" /> Export CSV
        </button>
      </header>

      {/* Search */}
      <div className="relative max-w-sm mt-6 mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by username or email..." className="w-full h-10 rounded-lg border border-input bg-background pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
      </div>

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center"><div className="size-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[40vh] text-center">
          <Users className="size-10 text-muted-foreground mb-4" />
          <h2 className="text-lg font-semibold">No contacts yet</h2>
          <p className="text-sm text-muted-foreground mt-1">Contacts are collected automatically when people trigger your automations.</p>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/30">
                  <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Username</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Email</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Follower</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Interactions</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Last Seen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map(contact => (
                  <tr key={contact.id} className="hover:bg-secondary/20 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="size-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                          {(contact.ig_username || contact.name || "U").charAt(0).toUpperCase()}
                        </div>
                        {contact.ig_username ? (
                          <a
                            href={`https://instagram.com/${contact.ig_username}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm font-medium hover:text-primary hover:underline transition-colors"
                          >
                            @{contact.ig_username}
                          </a>
                        ) : (
                          <span className="text-sm font-medium text-muted-foreground">
                            IG User ({contact.ig_user_id ? `#${contact.ig_user_id.slice(-6)}` : "unknown"})
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-xs text-muted-foreground">{contact.email || "—"}</td>
                    <td className="px-5 py-3">
                      {contact.is_follower ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-500"><UserCheck className="size-3" /> Yes</span>
                      ) : contact.is_follower === false ? (
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><UserX className="size-3" /> No</span>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-xs font-medium">{Math.max(contact.total_interactions || 1, 1)}</td>
                    <td className="px-5 py-3 text-xs text-muted-foreground">{contact.last_seen_at ? timeAgo(contact.last_seen_at) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between px-5 py-3 border-t border-border">
            <span className="text-xs text-muted-foreground">Page {page + 1}</span>
            <div className="flex gap-2">
              <button onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0} className="size-8 flex items-center justify-center rounded-md border border-input disabled:opacity-30 hover:bg-secondary"><ChevronLeft className="size-4" /></button>
              <button onClick={() => setPage(page + 1)} disabled={filtered.length < perPage} className="size-8 flex items-center justify-center rounded-md border border-input disabled:opacity-30 hover:bg-secondary"><ChevronRight className="size-4" /></button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
