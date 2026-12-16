import type { MetadataRoute } from "next"

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://givereply.com"
  const lastModified = new Date("2026-12-16T00:00:00.000Z")

  return [
    {
      url: baseUrl,
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    // High-Intent Comparison Pages
    {
      url: `${baseUrl}/compare/manychat`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/compare/linktree`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    // Core Feature Pages
    {
      url: `${baseUrl}/features/comment-to-dm`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/features/follower-gate`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    // Free Creator Tools
    {
      url: `${baseUrl}/tools/instagram-dm-script-generator`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    // Legal & Trust Pages
    {
      url: `${baseUrl}/privacy`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/refunds`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ]
}
