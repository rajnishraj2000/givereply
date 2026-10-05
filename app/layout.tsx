import type React from "react"
import type { Metadata } from "next"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"

export const metadata: Metadata = {
  metadataBase: new URL("https://givereply.com"),
  alternates: {
    canonical: "/",
  },
  title: "GiveReply — Instagram DM Automation for Creators",
  description:
    "Automate Instagram DMs when followers comment on your posts. Convert comments into leads, sales, and followers — on autopilot. Free forever for 1000 DMs/month.",
  keywords: [
    "instagram dm automation",
    "comment to dm",
    "instagram auto reply",
    "manychat alternative",
    "instagram automation tool",
    "instagram growth",
  ],
  openGraph: {
    title: "GiveReply — Instagram DM Automation for Creators",
    description: "Turn every comment into a conversation. Automate Instagram DMs and grow on autopilot.",
    url: "https://givereply.com",
    siteName: "GiveReply",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
}

const themeBootstrap = `
(function() {
  try {
    var stored = window.localStorage.getItem('givereply-theme');
    var theme = (stored === 'light' || stored === 'dark' || stored === 'system') ? stored : 'light';
    var resolved = theme === 'system'
      ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
      : theme;
    var root = document.documentElement;
    root.classList.toggle('dark', resolved === 'dark');
    root.style.colorScheme = resolved;
  } catch (_) {}
})();
`.trim()

import { Inter } from "next/font/google"

const inter = Inter({ subsets: ["latin"] })

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
      </head>
      <body
        className={`${inter.className} antialiased bg-background text-foreground`}
        suppressHydrationWarning
      >
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
