import type React from "react"
import type { Metadata } from "next"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { OrganizationSchema, SoftwareApplicationSchema, WebSiteSchema, HowToAutomateInstagramDmSchema, FAQPageSchema } from "@/components/structured-data"

export const metadata: Metadata = {
  metadataBase: new URL("https://givereply.com"),
  alternates: {
    canonical: "/",
  },
  applicationName: "GiveReply",
  appleWebApp: {
    title: "GiveReply",
  },
  title: {
    default: "GiveReply — Instagram DM Automation for Creators & Businesses",
    template: "%s | GiveReply",
  },
  description:
    "Automate Instagram DMs when followers comment on your posts. The best ManyChat alternative — convert comments into leads, sales, and followers on autopilot. Free forever for 1,000 DMs/month. Flat-rate pricing, no per-contact fees.",
  keywords: [
    "instagram dm automation",
    "comment to dm",
    "instagram auto reply",
    "manychat alternative",
    "manychat alternative",
    "instagram automation tool",
    "instagram growth",
    "instagram comment automation",
    "instagram dm bot",
    "comment to dm automation",
    "instagram marketing tool",
    "instagram lead generation",
    "best instagram dm automation",
    "free instagram automation",
    "givereply",
  ],
  openGraph: {
    title: "GiveReply — Instagram DM Automation for Creators & Businesses",
    description: "Turn every comment into a conversation. Automate Instagram DMs and grow on autopilot. Free for 1,000 DMs/month. The #1 ManyChat alternative.",
    url: "https://givereply.com",
    siteName: "GiveReply",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "GiveReply — Instagram DM Automation for Creators & Businesses",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "GiveReply — Instagram DM Automation for Creators",
    description: "Turn every comment into a conversation. Automate Instagram DMs and grow on autopilot. Free forever.",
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
        <SoftwareApplicationSchema />
        <WebSiteSchema />
        <HowToAutomateInstagramDmSchema />
        <FAQPageSchema />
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
