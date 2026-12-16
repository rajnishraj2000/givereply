import type { Metadata } from "next"
import type React from "react"
import { BreadcrumbSchema } from "@/components/structured-data"

export const metadata: Metadata = {
  title: "Free Instagram DM Script Generator — Comment-to-DM Templates",
  description:
    "Generate high-converting Instagram DM scripts for Reels, lead magnets, product launches, and coaching calls in 1 click. No sign-up required.",
  alternates: {
    canonical: "/tools/instagram-dm-script-generator",
  },
  openGraph: {
    title: "Free Instagram DM Script Generator — GiveReply",
    description:
      "Create personalized comment-to-DM templates by goal and brand tone, then automate them with GiveReply.",
    url: "https://givereply.com/tools/instagram-dm-script-generator",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Free Instagram DM Script Generator — GiveReply",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Instagram DM Script Generator — GiveReply",
    description:
      "Generate ready-to-send Instagram comment-to-DM templates for Reels, freebies, and product links.",
    images: ["/og-image.png"],
  },
}

export default function ScriptGeneratorLayout({ children }: { children: React.ReactNode }) {
  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "GiveReply Free Instagram DM Script Generator",
    url: "https://givereply.com/tools/instagram-dm-script-generator",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Any (Web Browser)",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    description:
      "Free browser tool for generating Instagram comment-to-DM message templates for lead magnets, digital product sales, and coaching bookings.",
  }

  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "https://givereply.com" },
          { name: "Tools", url: "https://givereply.com/tools/instagram-dm-script-generator" },
          { name: "Instagram DM Script Generator", url: "https://givereply.com/tools/instagram-dm-script-generator" },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }}
      />
      {children}
    </>
  )
}
