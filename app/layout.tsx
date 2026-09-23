import type React from "react"
import type { Metadata } from "next"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"

export const metadata: Metadata = {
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
    type: "website",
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
      </head>
      <body
        className="font-['Inter',sans-serif] antialiased bg-background text-foreground"
        suppressHydrationWarning
      >
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
