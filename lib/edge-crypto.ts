// Edge-compatible HMAC-SHA256 using the Web Crypto API
// Used for verifying Dodo Payments and Meta webhook signatures

export async function hmacSHA256(key: string, message: string): Promise<string> {
  const encoder = new TextEncoder()
  const keyData = encoder.encode(key)
  const msgData = encoder.encode(message)

  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    keyData,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  )

  const signature = await crypto.subtle.sign("HMAC", cryptoKey, msgData)
  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
}

// Timing-safe string comparison to prevent timing side-channel attacks
// on HMAC signature verification. Plain === leaks which byte position
// differs first, allowing incremental signature forgery.
export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  const encoder = new TextEncoder()
  const aBuf = encoder.encode(a)
  const bBuf = encoder.encode(b)
  let result = 0
  for (let i = 0; i < aBuf.length; i++) {
    result |= aBuf[i] ^ bBuf[i]
  }
  return result === 0
}

// Edge-compatible Base64 encoding (replaces Buffer.from().toString("base64"))
export function toBase64(str: string): string {
  return btoa(str)
}
