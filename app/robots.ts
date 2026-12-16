import type { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  const disallowedPaths = ["/dashboard/", "/api/"]

  return {
    rules: [
      {
        // General rule: Catch-all for any remaining bots not explicitly listed
        userAgent: "*",
        allow: "/",
        disallow: disallowedPaths,
      },
      // --------------------------------------------------
      // Traditional Search Engines & Social Media Crawlers
      // --------------------------------------------------
      {
        userAgent: [
          "Googlebot",
          "Slurp",
          "DuckDuckBot",
          "Baiduspider",
          "YandexBot",
          "Applebot",
          "facebookexternalhit",
          "Twitterbot",
          "LinkedInBot",
        ],
        allow: "/",
        disallow: disallowedPaths,
      },
      // --------------------------------------------------
      // AI Search & Answer Engine Crawlers (AEO / GEO)
      // Explicitly allowed across public pages & llms.txt
      // --------------------------------------------------
      {
        userAgent: [
          "OAI-SearchBot",
          "ChatGPT-User",
          "Claude-SearchBot",
          "Claude-User",
          "Google-Extended",
          "PerplexityBot",
          "Perplexity-User",
          "Bingbot",
          "Applebot-Extended",
          "DuckAssistBot",
          "MistralAI-User",
          "YouBot",
        ],
        allow: "/",
        disallow: disallowedPaths,
      },
      // --------------------------------------------------
      // AI Model Crawlers
      // --------------------------------------------------
      {
        userAgent: [
          "GPTBot",
          "ClaudeBot",
          "anthropic-ai",
          "CCBot",
          "Meta-ExternalAgent",
          "Amazonbot",
          "cohere-ai",
          "Bytespider",
        ],
        allow: "/",
        disallow: disallowedPaths,
      },
    ],
    sitemap: "https://givereply.com/sitemap.xml",
    host: "https://givereply.com",
  }
}
