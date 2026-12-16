"use client"

import Link from "next/link"
import { Logo } from "@/components/logo"
import { usePathname } from "next/navigation"
import { useState, useEffect } from "react"
import {
  LayoutDashboard, Zap, Instagram, FileText, Users, CreditCard, Settings,
  LogOut, ChevronLeft, ChevronRight, Send, Crown, Menu, X
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/automations", label: "Automations", icon: Zap },
  { href: "/dashboard/accounts", label: "IG Accounts", icon: Instagram },
  { href: "/dashboard/contacts", label: "Contacts", icon: Users },
  { href: "/dashboard/billing", label: "Billing", icon: CreditCard },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
]

interface SidebarProps {
  user: any
  collapsed: boolean
  onToggle: () => void
}

function Sidebar({ user, collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname()

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    window.location.href = "/login"
  }

  return (
    <aside className={`h-full flex flex-col border-r border-sidebar-border bg-sidebar-background text-sidebar-foreground transition-all duration-200 ${collapsed ? "w-[72px]" : "w-64"}`}>
      {/* Logo */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-sidebar-border">
        <Link href="/dashboard" className="flex items-center gap-2.5 overflow-hidden">
          <Logo className="size-8" />
          {!collapsed && <span className="text-base font-bold tracking-tight text-foreground">GiveReply</span>}
        </Link>
        <button onClick={onToggle} className="hidden md:flex size-7 items-center justify-center rounded-md hover:bg-sidebar-accent transition-colors">
          {collapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(item => {
          const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href))
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 h-10 px-3 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              } ${collapsed ? "justify-center px-0" : ""}`}
              title={collapsed ? item.label : undefined}
            >
              <item.icon className="size-4 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Upgrade card */}
      {!collapsed && user?.plan === "free" && (
        <div className="mx-3 mb-4 rounded-xl bg-card border border-border p-4">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-1.5">
              <Crown className="size-4 text-blue-600 dark:text-blue-400" />
              <span className="text-xs font-semibold text-foreground">Upgrade to Pro</span>
            </div>
            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-mono font-bold text-emerald-700 dark:text-emerald-400">
              -20% YR
            </span>
          </div>
          <p className="text-[11px] text-muted-foreground leading-relaxed mb-3">
            Unlimited DMs, follower gates &amp; follow-up sequences.
          </p>
          <Link href="/dashboard/billing" className="inline-flex items-center justify-center w-full h-8 rounded-lg bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 text-xs font-semibold transition-colors">
            $5/mo or $48/yr
          </Link>
        </div>
      )}

      {/* User */}
      <div className="border-t border-sidebar-border p-3">
        <div className={`flex items-center gap-3 ${collapsed ? "justify-center" : ""}`}>
          <div className="size-8 rounded-full bg-zinc-950 dark:bg-zinc-100 flex items-center justify-center text-white dark:text-zinc-950 text-xs font-bold shrink-0">
            {(user?.name || user?.email || "U").charAt(0).toUpperCase()}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.name || "User"}</p>
              <p className="text-[11px] text-muted-foreground truncate">{user?.email}</p>
            </div>
          )}
          {!collapsed && (
            <button onClick={handleLogout} className="size-8 flex items-center justify-center rounded-md hover:bg-sidebar-accent transition-colors" title="Sign out">
              <LogOut className="size-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  )
}

function MobileNav({ user }: { user: any }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    window.location.href = "/login"
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="md:hidden size-9 flex items-center justify-center rounded-lg hover:bg-secondary">
        <Menu className="size-5" />
      </button>
      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-sidebar-background border-r border-sidebar-border animate-slide-in-left">
            <div className="flex items-center justify-between h-16 px-4 border-b border-sidebar-border">
              <div className="flex items-center gap-2">
                <div className="size-8 rounded-lg bg-primary flex items-center justify-center">
                  <Send className="size-4 text-primary-foreground" />
                </div>
                <span className="font-bold">GiveReply</span>
              </div>
              <button onClick={() => setOpen(false)} className="size-8 flex items-center justify-center rounded-md hover:bg-sidebar-accent">
                <X className="size-4" />
              </button>
            </div>
            <nav className="py-4 px-3 space-y-1">
              {NAV_ITEMS.map(item => {
                const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href))
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`flex items-center gap-3 h-10 px-3 rounded-lg text-sm font-medium transition-all ${
                      isActive ? "bg-sidebar-primary text-sidebar-primary-foreground" : "text-sidebar-foreground hover:bg-sidebar-accent"
                    }`}
                  >
                    <item.icon className="size-4" />
                    <span>{item.label}</span>
                  </Link>
                )
              })}
            </nav>
            <div className="absolute bottom-0 left-0 right-0 border-t border-sidebar-border p-3">
              <button onClick={handleLogout} className="flex items-center gap-3 w-full h-10 px-3 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-all">
                <LogOut className="size-4" /> Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null)
  const [collapsed, setCollapsed] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setCollapsed(localStorage.getItem("givereply-sidebar") === "collapsed")

    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data: { user: authUser } }) => {
      if (authUser) {
        const { data: profile } = await supabase
          .from("users")
          .select("*")
          .eq("id", authUser.id)
          .maybeSingle()
        setUser(profile || { id: authUser.id, email: authUser.email, name: authUser.user_metadata?.name, plan: "free" })
      }
      setLoading(false)
    })
  }, [])

  const toggleSidebar = () => {
    setCollapsed(prev => {
      const next = !prev
      localStorage.setItem("givereply-sidebar", next ? "collapsed" : "expanded")
      return next
    })
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="size-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <div className={`hidden md:flex md:flex-col md:fixed md:inset-y-0 z-50 transition-all duration-200 ${collapsed ? "md:w-[72px]" : "md:w-64"}`}>
        <Sidebar user={user} collapsed={collapsed} onToggle={toggleSidebar} />
      </div>

      {/* Main content */}
      <div className={`flex-1 flex flex-col transition-all duration-200 ${collapsed ? "md:pl-[72px]" : "md:pl-64"}`}>
        {/* Mobile header */}
        <header className="md:hidden h-16 border-b border-border bg-background flex items-center justify-between px-4 sticky top-0 z-40">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-lg bg-primary flex items-center justify-center">
              <Send className="size-4 text-primary-foreground" />
            </div>
            <span className="font-bold">GiveReply</span>
          </div>
          <MobileNav user={user} />
        </header>

        <main className="dashboard-canvas flex-1 relative">
          {children}
        </main>
      </div>
    </div>
  )
}
