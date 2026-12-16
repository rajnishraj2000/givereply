// JSON-LD Structured Data for GiveReply
// Engineered for Google, Bing, SearchGPT, Perplexity, Gemini, and Claude Knowledge Graph Ingestion

export interface BreadcrumbItem {
  name: string
  url: string
}

export interface FaqEntry {
  q: string
  a: string
}

export function OrganizationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": "https://givereply.com/#organization",
    name: "GiveReply",
    alternateName: ["GiveReply Instagram Automation", "GiveReply.com"],
    url: "https://givereply.com",
    logo: {
      "@type": "ImageObject",
      url: "https://givereply.com/icon.png",
    },
    description:
      "GiveReply is an official Meta Graph API-powered Instagram DM automation platform that automatically sends Direct Messages, links, follower gates, and follow-up sequences when users comment on posts and Reels.",
    email: "admin@givereply.com",
    foundingDate: "2026",
    areaServed: "Worldwide",
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: "admin@givereply.com",
      availableLanguage: ["English"],
    },
    knowsAbout: [
      "Instagram DM Automation",
      "Comment to DM Automation",
      "Instagram Follower Gate",
      "ManyChat Alternative",
      "Instagram Marketing Automation",
      "Creator Lead Generation",
    ],
    sameAs: [
      "https://x.com/GiveReplys",
      "https://www.instagram.com/givereplys/",
      "https://github.com/rajnishraj2000/givereply",
    ],
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

export function SoftwareApplicationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": "https://givereply.com/#software",
    name: "GiveReply",
    applicationCategory: "BusinessApplication",
    applicationSubCategory: "MarketingApplication",
    operatingSystem: "Web-based (Cloud SaaS)",
    softwareVersion: "2.0",
    url: "https://givereply.com",
    mainEntityOfPage: "https://givereply.com",
    screenshot: "https://givereply.com/og-image.png",
    description:
      "Official Meta Graph API Instagram DM automation software — automatically send direct messages with links, downloads, follower gates, and follow-up sequences when followers comment keywords on your Instagram Reels and posts. Flat USD pricing starting free for 1,000 DMs/month.",
    publisher: {
      "@id": "https://givereply.com/#organization",
    },
    isSimilarTo: [
      "https://manychat.com",
      "https://linktr.ee",
    ],
    offers: [
      {
        "@type": "Offer",
        name: "Free Plan",
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
        url: "https://givereply.com/#pricing",
        description:
          "1 Instagram account, 1,000 automated DMs per month, comment-to-DM triggers, direct message keyword triggers, lead CRM with CSV export, and public comment auto-replies.",
      },
      {
        "@type": "Offer",
        name: "Pro Monthly Plan",
        price: "5",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
        url: "https://givereply.com/#pricing",
        priceValidUntil: "2027-12-31",
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price: "5",
          priceCurrency: "USD",
          billingDuration: 1,
          unitCode: "MON",
        },
        description:
          "Billed monthly: 2 Instagram accounts, unlimited automated DMs, follower gate (require follow to unlock link), automated follow-up sequences, priority support, and 100% white-label (no GiveReply branding).",
      },
      {
        "@type": "Offer",
        name: "Pro Yearly Plan (20% Off)",
        price: "48",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
        url: "https://givereply.com/#pricing",
        priceValidUntil: "2027-12-31",
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price: "48",
          priceCurrency: "USD",
          billingDuration: 1,
          unitCode: "ANN",
        },
        description:
          "Billed annually ($4/month equivalent — Save 20%): 2 Instagram accounts, unlimited automated DMs, follower gate, automated follow-up sequences, priority support, and 100% white-label.",
      },
    ],
    featureList: [
      "Comment to DM Automation",
      "Follower Gate (require follow to unlock link)",
      "Time-Delayed Follow-Up Sequences (30m to 48h)",
      "Automatic Lead & Contact CRM with CSV export",
      "Organic Human Jitter Delays (800ms-1800ms)",
      "Automated Public Comment Replies",
      "Global cards, Apple Pay & Google Pay support via Dodo Payments",
    ],
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

export function HowToAutomateInstagramDmSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to Automate Instagram DMs When Someone Comments on Your Post",
    description:
      "A step-by-step guide to setting up automated comment-to-DM responses on Instagram Reels and posts using GiveReply.",
    totalTime: "PT2M",
    step: [
      {
        "@type": "HowToStep",
        name: "Connect your Instagram Professional Account",
        text: "Log in to GiveReply and connect your Instagram Creator or Business account via official Meta OAuth in 1 click.",
        url: "https://givereply.com/signup",
      },
      {
        "@type": "HowToStep",
        name: "Create a New Automation and Choose Keyword",
        text: "Enter a trigger keyword like 'LINK' or 'GUIDE', or select 'any comment' to respond to all post comments.",
        url: "https://givereply.com/features/comment-to-dm",
      },
      {
        "@type": "HowToStep",
        name: "Write Your DM Message and Add Your Link",
        text: "Type the direct message your followers will receive and insert your link or free download URL.",
      },
      {
        "@type": "HowToStep",
        name: "Enable Follower Gate (Optional)",
        text: "Toggle the Follower Gate checkbox if you want to require users to follow your account before your link is unlocked.",
        url: "https://givereply.com/features/follower-gate",
      },
      {
        "@type": "HowToStep",
        name: "Publish and Post on Instagram",
        text: "Save your automation and publish your Instagram Reel. Tell viewers in the caption or video to comment your keyword.",
      },
    ],
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

export function FAQPageSchema() {
  const faqs: FaqEntry[] = [
    {
      q: "What is GiveReply?",
      a: "GiveReply is an official Meta Graph API Instagram DM automation platform built for creators and brands worldwide. When an Instagram user comments a keyword on a Reel or post, GiveReply posts a public reply and sends them an automated direct message with your link, download, or offer within 2-5 seconds.",
    },
    {
      q: "Is GiveReply a good alternative to ManyChat?",
      a: "Yes. Unlike ManyChat, which starts at $15/month for 500 contacts and scales to $45-$145+/month as your list grows, GiveReply offers flat-rate pricing of $5/month (or $48/year — $4/month, 20% off) for unlimited DMs with zero per-contact penalties, plus 1,000 free DMs every month.",
    },
    {
      q: "What is an Instagram Follower Gate?",
      a: "A Follower Gate is a Pro feature in GiveReply that verifies whether a commenter follows your Instagram account before delivering your link. Non-followers receive an interactive 'Follow to unlock' card, and the link unlocks automatically once they follow.",
    },
    {
      q: "Is GiveReply safe to use with my Instagram account?",
      a: "Yes. GiveReply uses the official Instagram Graph API provided by Meta. We never ask for your password or use scraping. All messages run through Meta-approved webhooks with human-like organic jitter delays (800ms-1800ms) and automatic STOP/START opt-out handling.",
    },
    {
      q: "How much does GiveReply cost?",
      a: "GiveReply offers a Free Forever plan with 1,000 automated DMs per month and 1 Instagram account. The Pro plan is $5/month or $48/year ($4/month equivalent, 20% discount) with 2 Instagram accounts, unlimited DMs, follower gates, automated follow-up sequences, and no GiveReply branding.",
    },
    {
      q: "Does GiveReply work worldwide and what payment methods are accepted?",
      a: "Yes, GiveReply serves creators and businesses globally in USD. Subscriptions are processed securely via Dodo Payments using Visa, Mastercard, American Express, Apple Pay, Google Pay, and supported local payment methods.",
    },
  ]

  return <FaqJsonLd faqs={faqs} />
}

export function FaqJsonLd({ faqs }: { faqs: FaqEntry[] }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(f => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.a,
      },
    })),
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

export function BreadcrumbSchema({ items }: { items: BreadcrumbItem[] }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

export function WebSiteSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": "https://givereply.com/#website",
    name: "GiveReply",
    alternateName: ["Give Reply", "GiveReply.com", "givereply"],
    url: "https://givereply.com",
    description:
      "Instagram DM automation platform for creators and businesses worldwide. Turn post and Reel comments into leads, sales, and followers on autopilot.",
    publisher: {
      "@id": "https://givereply.com/#organization",
    },
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}
