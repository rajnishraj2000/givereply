import { Redis } from "@upstash/redis"

let redis: Redis | null = null

function getRedis(): Redis {
  if (!redis) {
    redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    })
  }
  return redis
}

/**
 * Sliding window rate limiter using Upstash Redis.
 * Returns true if the request is within limits, false if rate limited.
 */
export async function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<boolean> {
  const r = getRedis()
  const now = Date.now()
  const windowStart = now - windowMs

  const redisKey = `ratelimit:${key}`

  // Remove old entries outside window
  await r.zremrangebyscore(redisKey, 0, windowStart)

  // Count entries in current window
  const count = await r.zcard(redisKey)

  if (count >= limit) {
    return false // Rate limited
  }

  // Add current request
  await r.zadd(redisKey, { score: now, member: `${now}-${Math.random()}` })
  await r.expire(redisKey, Math.ceil(windowMs / 1000))

  return true
}

/**
 * Check if a workspace can send a DM (1 per 3 seconds per workspace)
 */
export async function canSendDMNow(workspaceId: string): Promise<boolean> {
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token || url.includes("xxx") || token === "xxx") {
    // Redis not configured — allow in development/fallback mode
    return true
  }
  try {
    return await checkRateLimit(workspaceId, 1, 3000) // 1 DM per 3 seconds
  } catch (err) {
    console.warn("[rate-limit] Redis error, allowing DM fallback:", err)
    return true
  }
}
