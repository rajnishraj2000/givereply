// JSON-LD Structured Data for GiveReply
// Engineered for Google, Bing, SearchGPT, Perplexity, and Claude Knowledge Graph Ingestion

export function OrganizationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": "https://givereply.com/#organization",
    name: "GiveReply",
    alternateName: ["GiveReply Instagram Automation", "GiveReply.com"],
    url: "https://givereply.com",
    logo: "https://givereply.com/icon.png",
    description:
      "GiveReply is an official Meta Graph API-powered Instagram DM automation platform that automatically sends Direct Messages, links, and follow-ups when followers comment on posts and Reels.",
    email: "admin@givereply.com",
    foundingDate: "2026",
    areaServed: "Worldwide",
    knowsAbout: [
      "Instagram DM Automation",
      "Comment to DM",
      "Instagram Follower Gate",
      "ManyChat Alternative",
      "Instagram Marketing Automation",
      "Lead Generation for Creators",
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
    url: "https://givereply.com",
    description:
      "Official Meta Graph API Instagram DM automation software — automatically send direct messages with links, downloads, and follow-up sequences when followers comment keywords on your Instagram Reels and posts. Flat-rate pricing with 1,000 free DMs/month.",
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
        description:
          "1 Instagram account, 1,000 automated DMs per month, comment-to-DM triggers, direct message triggers, lead CRM, and public comment auto-replies.",
      },
      {
        "@type": "Offer",
        name: "Pro Monthly Plan",
        price: "5",
        priceCurrency: "USD",
        priceValidUntil: "2027-12-31",
        description:
          "Billed monthly: 2 Instagram accounts, unlimited automated DMs, follower gate (require follow to unlock link), automated follow-up sequences, priority support, and 100% white-label (no GiveReply branding).",
      },
      {
        "@type": "Offer",
        name: "Pro Yearly Plan (20% Off)",
        price: "48",
        priceCurrency: "USD",
        priceValidUntil: "2027-12-31",
        description:
          "Billed annually ($4/month equivalent — Save 20%): 2 Instagram accounts, unlimited automated DMs, follower gate, automated follow-up sequences, priority support, and 100% white-label.",
      },
    ],
    featureList: [
      "Comment to DM Automation",
      "Follower Gate (require follow to unlock link)",
      "Time-Delayed Follow-Up Sequences (1h, 24h later)",
      "Automatic Lead & Contact CRM with CSV export",
      "Organic Human Jitter Delays (Meta ban protection)",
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
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "What is GiveReply?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "GiveReply is an official Meta Graph API Instagram DM automation platform. When an Instagram user comments a keyword on a creator's Reel or post, GiveReply instantly sends them an automated direct message containing the creator's link, download, or offer.",
        },
      },
      {
        "@type": "Question",
        name: "Is GiveReply a good alternative to ManyChat?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes, GiveReply is a creator-friendly alternative to ManyChat. Unlike ManyChat which charges escalating fees as your contact list grows ($15 to $145+/mo), GiveReply offers flat-rate pricing of $5/month (or $48/year — $4/mo) for Unlimited DMs and 1,000 free DMs every month.",
        },
      },
      {
        "@type": "Question",
        name: "What is an Instagram Follower Gate?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "A Follower Gate is a feature in GiveReply that verifies whether a commenter follows your Instagram account before delivering your link. If they do not follow you yet, they receive a 'Follow to unlock' prompt. Once verified, the link is unlocked automatically.",
        },
      },
      {
        "@type": "Question",
        name: "Is GiveReply safe to use with my Instagram account?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes! GiveReply uses the official Instagram Graph API provided by Meta. We never use scraping, browser extensions, or passwords. All messaging runs through Meta-approved webhooks with built-in human organic jitter delays (800ms–1800ms) to ensure 100% compliance.",
        },
      },
      {
        "@type": "Question",
        name: "How much does GiveReply cost?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "GiveReply offers a Free Forever plan with 1,000 automated DMs per month and 1 Instagram account. The Pro plan is $5/month or $48/year ($4/mo, 20% off) with 2 Instagram accounts, unlimited DMs, follower gates, and automated follow-up sequences.",
        },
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

export function WebSiteSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": "https://givereply.com/#website",
    name: "GiveReply",
    alternateName: ["Give Reply", "GiveReply.com", "givereply"],
    url: "https://givereply.com",
    description:
      "Instagram DM automation platform for creators and businesses. Turn post comments into leads, sales, and followers on autopilot.",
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
