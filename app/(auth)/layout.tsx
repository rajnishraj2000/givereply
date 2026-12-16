import type { Metadata } from "next"
import type React from "react"

export const metadata: Metadata = {
  title: "Account — GiveReply",
  description: "Sign in or create your free GiveReply account to automate Instagram DMs.",
  robots: {
    index: false,
    follow: true,
  },
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-background">
      <div className="absolute inset-0 bg-grid opacity-40" />
      <div className="relative z-10 w-full max-w-md px-6">
        {children}
      </div>
    </div>
  )
}
