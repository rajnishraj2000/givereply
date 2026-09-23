"use client"

import { useEffect, useState } from "react"
import { FileText, Search, Filter, ChevronLeft, ChevronRight, Send, AlertCircle, CheckCircle2, Clock } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { timeAgo } from "@/lib/utils"

export default function LogsPage() {
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [page, setPage] = useState(0)
  const perPage = 20

  useEffect(() => { loadLogs() }, [page, statusFilter])

  async function loadLogs() {
    setLoading(true)
    const supabase = createClient()
    let query = supabase.from("message_logs").select("*").order("created_at", { ascending: false }).range(page * perPage, (page + 1) * perPage - 1)
    if (statusFilter !== "all") query = query.eq("status", statusFilter)
    const { data } = await query
    setLogs(data || [])
    setLoading(false)
  }

  const filteredLogs = search ? logs.filter(l => l.trigger_text?.toLowerCase().includes(search.toLowerCase()) || l.message_sent?.toLowerCase().includes(search.toLowerCase())) : logs

  const statusIcon = (status: string) => {
    switch (status) {
      case "sent": return <CheckCircle2 className="size-3.5 text-green-500" />
      case "failed": return <AlertCircle className="size-3.5 text-red-500" />
      default: return <Clock className="size-3.5 text-yellow-500" />
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 py-7 sm:px-8 lg:px-10">
      <header className="border-b border-border pb-7">
        <h1 className="text-3xl font-semibold tracking-tight">Message Logs</h1>
        <p className="mt-1 text-sm text-muted-foreground">Track every DM sent by your automations.</p>
      </header>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mt-6 mb-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search messages..." className="w-full h-10 rounded-lg border border-input bg-background pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <div className="flex gap-2">
          {["all", "sent", "queued", "failed"].map(status => (
            <button
              key={status}
              onClick={() => { setStatusFilter(status); setPage(0) }}
              className={`h-9 px-3 rounded-lg text-xs font-medium transition-all ${statusFilter === status ? "bg-primary text-primary-foreground" : "border border-input hover:bg-secondary"}`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center"><div className="size-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : filteredLogs.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[40vh] text-center">
          <FileText className="size-10 text-muted-foreground mb-4" />
          <h2 className="text-lg font-semibold">No logs yet</h2>
          <p className="text-sm text-muted-foreground mt-1">Messages sent by your automations will be logged here.</p>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/30">
                  <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Status</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Trigger</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Message Sent</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Type</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredLogs.map(log => (
                  <tr key={log.id} className="hover:bg-secondary/20 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        {statusIcon(log.status)}
                        <span className={`text-xs font-medium ${log.status === "sent" ? "text-green-500" : log.status === "failed" ? "text-red-500" : "text-yellow-500"}`}>
                          {log.status || "queued"}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3 max-w-[200px]">
                      <p className="truncate text-xs">&ldquo;{log.trigger_text || "—"}&rdquo;</p>
                    </td>
                    <td className="px-5 py-3 max-w-[300px]">
                      <p className="truncate text-xs text-muted-foreground">{log.message_sent || "—"}</p>
                    </td>
                    <td className="px-5 py-3">
                      <span className="inline-flex items-center rounded-md bg-secondary px-2 py-0.5 text-[10px] font-medium capitalize">{log.trigger_type || "keyword"}</span>
                    </td>
                    <td className="px-5 py-3 text-xs text-muted-foreground whitespace-nowrap">{timeAgo(log.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Pagination */}
          <div className="flex items-center justify-between px-5 py-3 border-t border-border">
            <span className="text-xs text-muted-foreground">Page {page + 1}</span>
            <div className="flex gap-2">
              <button onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0} className="size-8 flex items-center justify-center rounded-md border border-input disabled:opacity-30 hover:bg-secondary">
                <ChevronLeft className="size-4" />
              </button>
              <button onClick={() => setPage(page + 1)} disabled={filteredLogs.length < perPage} className="size-8 flex items-center justify-center rounded-md border border-input disabled:opacity-30 hover:bg-secondary">
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
