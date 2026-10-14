import type { MetadataRoute } from "next"

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://givereply.com"
  const now = new Date()

  return [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    // High-Intent Comparison Pages
    {
      url: `${baseUrl}/compare/manychat`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/compare/linktree`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    // Core Feature Pages
    {
      url: `${baseUrl}/features/comment-to-dm`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/features/follower-gate`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    // Free Tools
    {
      url: `${baseUrl}/tools/instagram-dm-script-generator`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    // Auth & App
    {
      url: `${baseUrl}/login`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/signup`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    // Legal & Company
    {
      url: `${baseUrl}/privacy`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/refunds`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ]
}
