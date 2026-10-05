import type { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        // Allow all search engines and AI crawlers
        userAgent: "*",
        allow: "/",
        disallow: ["/dashboard/", "/api/"],
      },
      {
        // Explicitly allow Google's AI crawler
        userAgent: "Google-Extended",
        allow: "/",
      },
      {
        // Explicitly allow ChatGPT's crawler
        userAgent: "ChatGPT-User",
        allow: "/",
      },
      {
        // Explicitly allow GPTBot (OpenAI)
        userAgent: "GPTBot",
        allow: "/",
      },
      {
        // Explicitly allow Anthropic's Claude
        userAgent: "anthropic-ai",
        allow: "/",
      },
      {
        // Explicitly allow Perplexity's crawler
        userAgent: "PerplexityBot",
        allow: "/",
      },
      {
        // Explicitly allow Bing's AI crawler
        userAgent: "Bingbot",
        allow: "/",
      },
    ],
    sitemap: "https://givereply.com/sitemap.xml",
  }
}
