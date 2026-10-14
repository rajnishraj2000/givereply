import type { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        // General rule: Catch-all for any remaining bots not explicitly listed
        userAgent: "*",
        allow: "/",
        disallow: ["/dashboard/", "/api/"],
      },
      // --------------------------------------------------
      // Traditional Search Engines & Social Media Crawlers
      // --------------------------------------------------
      {
        userAgent: [
          "Googlebot",          // Google Search
          "Slurp",              // Yahoo Search
          "DuckDuckBot",        // DuckDuckGo
          "Baiduspider",        // Baidu (China)
          "YandexBot",          // Yandex (Russia)
          "Applebot",           // Apple Search/Siri
          "facebookexternalhit",// Facebook & Instagram link previews
          "Twitterbot",         // Twitter (X) link previews
          "LinkedInBot",        // LinkedIn link previews
        ],
        allow: "/",
      },
      // --------------------------------------------------
      // AI Search & Assistant Bots (High Priority for AEO)
      // These bots provide real-time answers with citations.
      // --------------------------------------------------
      {
        // OpenAI Search (SearchGPT) and ChatGPT User requests
        userAgent: ["OAI-SearchBot", "ChatGPT-User"],
        allow: "/",
      },
      {
        // Anthropic Claude Search and User requests
        userAgent: ["Claude-SearchBot", "Claude-User"],
        allow: "/",
      },
      {
        // Google AI Overviews and Gemini
        userAgent: "Google-Extended",
        allow: "/",
      },
      {
        // Perplexity AI
        userAgent: "PerplexityBot",
        allow: "/",
      },
      {
        // Microsoft Copilot / Bing AI
        userAgent: "Bingbot",
        allow: "/",
      },
      // --------------------------------------------------
      // AI Model Training & Search Crawlers
      // Allowed to ensure GiveReply is cited in LLM answers.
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
      },
    ],
    sitemap: "https://givereply.com/sitemap.xml",
  }
}
