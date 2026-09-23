import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export const runtime = 'edge'

export async function GET(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const page = Number(searchParams.get("page") || "0")
  const perPage = 25
  const format = searchParams.get("format")

  const { data, error } = await supabase
    .from("contacts")
    .select("*")
    .order("last_seen_at", { ascending: false })
    .range(page * perPage, (page + 1) * perPage - 1)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  if (format === "csv") {
    const headers = "Username,Email,Follower,Interactions,First Seen,Last Seen\n"
    const rows = (data || []).map((c: any) =>
      `${c.ig_username || ""},${c.email || ""},${c.is_follower ? "Yes" : "No"},${c.total_interactions || 0},${c.first_seen_at || ""},${c.last_seen_at || ""}`
    ).join("\n")
    return new NextResponse(headers + rows, {
      headers: { "Content-Type": "text/csv", "Content-Disposition": "attachment; filename=contacts.csv" },
    })
  }

  return NextResponse.json(data)
}
