// JSON-LD Structured Data for GiveReply
// These schemas help Google, Bing, and AI engines understand what GiveReply is

export function OrganizationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "GiveReply",
    url: "https://givereply.com",
    logo: "https://givereply.com/icon.png",
    description:
      "GiveReply is an Instagram DM automation platform that lets creators and businesses automatically send Direct Messages when followers comment keywords on posts and Reels.",
    email: "givereplysupport@gmail.com",
    contactPoint: {
      "@type": "ContactPoint",
      email: "givereplysupport@gmail.com",
      contactType: "customer support",
    },
    address: {
      "@type": "PostalAddress",
      addressCountry: "IN",
    },
    foundingDate: "2026",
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
    name: "GiveReply",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: "https://givereply.com",
    description:
      "Instagram DM automation tool — automatically send Direct Messages when followers comment keywords on your Instagram posts and Reels. Free for 1,000 DMs/month.",
    offers: [
      {
        "@type": "Offer",
        name: "Free Plan",
        price: "0",
        priceCurrency: "INR",
        description:
          "1 Instagram account, 1,000 DMs per month, comment-to-DM automation, contact CRM, message logs, and basic analytics.",
      },
      {
        "@type": "Offer",
        name: "Pro Plan",
        price: "299",
        priceCurrency: "INR",
        priceValidUntil: "2027-12-31",
        description:
          "2 Instagram accounts, unlimited DMs, follower gate, follow-up messages, priority support, and no GiveReply branding.",
      },
    ],
    aggregateRating: undefined, // Add when you have real reviews
    featureList: [
      "Comment to DM Automation",
      "Follower Gate (require follow before DM)",
      "Follow-Up Messages (automated sequences)",
      "Contact CRM",
      "Real-Time Analytics Dashboard",
      "Rate-Safe Delivery (smart queue)",
      "UPI & Razorpay Payments",
    ],
  }

  // Remove undefined fields
  const cleanSchema = JSON.parse(
    JSON.stringify(schema, (_, v) => (v === undefined ? undefined : v))
  )

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(cleanSchema) }}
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
        name: "Is GiveReply safe to use with my Instagram account?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes! GiveReply uses the official Instagram Graph API provided by Meta. We never use scraping, browser automation, or any method that violates Instagram's terms. Your account is completely safe.",
        },
      },
      {
        "@type": "Question",
        name: "How does the comment-to-DM automation work?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "You create an automation with a keyword (e.g., 'LINK'). When someone comments that keyword on your post or Reel, Instagram notifies our server via webhook, and we instantly send them a DM with your message. It takes about 2-5 seconds.",
        },
      },
      {
        "@type": "Question",
        name: "What is the Follower Gate?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "The Follower Gate is a Pro feature that checks if the person commenting actually follows your account. If they don't, they'll receive a 'Follow to unlock' message first. Once they follow, the content is delivered automatically.",
        },
      },
      {
        "@type": "Question",
        name: "What are Follow-Up Messages?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Follow-up messages are automated DMs sent after the initial message — for example, 1 hour later or 24 hours later. This is perfect for nurturing leads, reminding them about your offer, or building a relationship.",
        },
      },
      {
        "@type": "Question",
        name: "Do I need a Business or Creator account?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes, you need either an Instagram Business or Creator account (both work). This is required by Meta to use the Instagram Graph API for messaging.",
        },
      },
      {
        "@type": "Question",
        name: "Can I cancel anytime?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Absolutely. You can cancel your Pro subscription anytime from your dashboard. You'll keep Pro features until the end of your billing period.",
        },
      },
      {
        "@type": "Question",
        name: "What payment methods do you accept?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "We accept UPI, credit/debit cards, net banking, and wallets via Razorpay — all popular payment methods in India.",
        },
      },
      {
        "@type": "Question",
        name: "Is GiveReply a good alternative to ManyChat for India?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes! GiveReply is built specifically for Indian creators and businesses. Unlike ManyChat which charges per contact in USD, GiveReply offers flat-rate pricing in INR (₹299/month for Pro) with UPI and Razorpay support. You get a generous free tier of 1,000 DMs/month with no credit card required.",
        },
      },
      {
        "@type": "Question",
        name: "How is GiveReply different from ManyChat?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "GiveReply is purpose-built for Instagram comment-to-DM automation with flat pricing (no per-contact fees). ManyChat charges per contact and is designed for multi-channel use. GiveReply is ideal if you're an Indian creator who wants simple, affordable Instagram DM automation without the complexity of a full chatbot builder.",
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
    name: "GiveReply",
    url: "https://givereply.com",
    description:
      "Instagram DM automation tool for creators and businesses. Automatically send DMs when followers comment keywords on your posts.",
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}
