import { Redis } from "@upstash/redis"
import { supabaseAdmin } from "./supabase/admin"

let redis: Redis | null = null
function getRedis(): Redis | null {
  if (redis) return redis
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token || url.includes("xxx")) return null
  redis = new Redis({ url, token })
  return redis
}

function keywordMatches(keywords: string[], text: string): boolean {
  const lower = text.toLowerCase().trim()
  return keywords.some(k => {
    try {
      return new RegExp(`\\b${k.replace(/[.*+?^${}()|[\\]\\]/g, "\\$&")}\\b`, "i").test(lower)
    } catch {
      return lower.includes(k.toLowerCase())
    }
  })
}

export async function invalidateWebhookCache(igUserId: string): Promise<void> {
  const r = getRedis()
  if (!r || !igUserId) return
  try {
    await r.del(`automations:${igUserId}`)
  } catch (err) {
    console.warn("[webhook-cache] Failed to invalidate cache:", err)
  }
}

export async function shouldProcessWebhook(igUserId: string, text: string, type: "comment" | "dm"): Promise<boolean> {
  const r = getRedis()
  if (!r) return true // Fallback to processing if Redis is unavailable

  const cacheKey = `automations:${igUserId}`
  try {
    let automations = await r.get<any[]>(cacheKey)

    if (!automations) {
      // Cache miss - fetch from DB
      const { data: workspace } = await supabaseAdmin
        .from("workspaces")
        .select("id")
        .eq("ig_user_id", igUserId)
        .maybeSingle()
      
      if (!workspace) return false

      const { data: dbAutomations } = await supabaseAdmin
        .from("automations")
        .select("trigger_source, trigger_type, trigger_keywords")
        .eq("workspace_id", workspace.id)
        .eq("is_active", true)

      automations = dbAutomations || []
      
      // Cache for 5 minutes
      await r.setex(cacheKey, 300, automations)
    }

    if (automations.length === 0) return false

    // Check if any automation matches
    for (const auto of automations) {
      if (auto.trigger_source === type) {
        if (auto.trigger_type === "any") {
          return true
        }
        if (keywordMatches(auto.trigger_keywords || [], text)) {
          return true
        }
      }
    }

    return false // No matching automation found
  } catch (err) {
    console.error("[webhook-cache] Error checking cache, allowing by default:", err)
    return true
  }
}
