import type React from "react"
import type { Metadata } from "next"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { OrganizationSchema, WebSiteSchema } from "@/components/structured-data"

export const metadata: Metadata = {
  metadataBase: new URL("https://givereply.com"),
  alternates: {
    canonical: "/",
    types: {
      "text/plain": [
        { url: "/llms.txt", title: "GiveReply AI Summary (llms.txt)" },
        { url: "/llms-full.txt", title: "GiveReply Full AI Docs (llms-full.txt)" },
      ],
    },
  },
  applicationName: "GiveReply",
  category: "Social Media Marketing Software",
  authors: [{ name: "GiveReply", url: "https://givereply.com" }],
  creator: "GiveReply",
  publisher: "GiveReply",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  appleWebApp: {
    title: "GiveReply",
  },
  title: {
    default: "GiveReply — Instagram DM Automation for Creators & Brands",
    template: "%s | GiveReply",
  },
  description:
    "Automate Instagram DMs when followers comment on Reels and posts. The flat-rate ManyChat alternative ($5/mo or $48/yr) with Follower Gates, CRM, and 1,000 free DMs/month.",
  keywords: [
    "instagram dm automation",
    "comment to dm automation",
    "instagram auto reply",
    "manychat alternative",
    "instagram follower gate",
    "reel comment to dm",
    "instagram automation tool",
    "linktree alternative instagram",
    "instagram dm bot",
    "instagram lead generation",
    "best instagram dm automation",
    "free instagram automation",
    "givereply",
  ],
  openGraph: {
    title: "GiveReply — Instagram DM Automation for Creators & Brands",
    description:
      "Turn every Reel comment into a DM conversation. Automate Instagram DMs with Follower Gates and flat USD pricing ($5/mo or $48/yr). Free for 1,000 DMs/month.",
    url: "https://givereply.com",
    siteName: "GiveReply",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "GiveReply — Instagram DM Automation for Creators & Brands",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@GiveReplys",
    creator: "@GiveReplys",
    title: "GiveReply — Instagram DM Automation for Creators",
    description:
      "Turn every Reel comment into an instant DM & lead. Free for 1,000 DMs/month, flat $5/mo ($48/yr) Pro.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    // Add your Google Search Console verification code here
    // google: "your-verification-code",
  },
  icons: {
    icon: [
      { url: "/icon.png", type: "image/png" },
      { url: "/favicon.ico", type: "image/x-icon" },
    ],
    shortcut: "/icon.png",
    apple: [
      { url: "/apple-icon.png", type: "image/png" }
    ],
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
        <OrganizationSchema />
        <WebSiteSchema />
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
