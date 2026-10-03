import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase/admin"

export const runtime = 'edge'

// Meta Data Deletion Request Callback
// When a user removes your app from their Facebook/Instagram settings,
// Meta sends a signed_request to this endpoint. We must:
// 1. Parse and verify the signed_request
// 2. Delete the user's data
// 3. Return a JSON response with a confirmation_code and a status URL

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const signedRequest = formData.get("signed_request") as string

    if (!signedRequest) {
      return NextResponse.json({ error: "Missing signed_request" }, { status: 400 })
    }

    const appSecret = process.env.INSTAGRAM_APP_SECRET
    if (!appSecret) {
      console.error("[data-deletion] INSTAGRAM_APP_SECRET not configured")
      return NextResponse.json({ error: "Server configuration error" }, { status: 500 })
    }

    // Parse the signed_request (format: "<base64url_signature>.<base64url_payload>")
    const [encodedSig, encodedPayload] = signedRequest.split(".")
    if (!encodedSig || !encodedPayload) {
      return NextResponse.json({ error: "Invalid signed_request format" }, { status: 400 })
    }

    // Verify the signature using HMAC-SHA256
    const encoder = new TextEncoder()
    const keyData = encoder.encode(appSecret)
    const cryptoKey = await crypto.subtle.importKey(
      "raw",
      keyData,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    )
    const signatureData = await crypto.subtle.sign("HMAC", cryptoKey, encoder.encode(encodedPayload))
    const expectedSig = base64UrlEncode(new Uint8Array(signatureData))

    if (expectedSig !== encodedSig) {
      console.error("[data-deletion] Signature verification failed")
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 })
    }

    // Decode the payload
    const payloadJson = atob(base64UrlToBase64(encodedPayload))
    const payload = JSON.parse(payloadJson)
    const metaUserId = payload.user_id // This is the app-scoped user ID from Meta

    console.log(`[data-deletion] Verified data deletion request for Meta user: ${metaUserId}`)

    // Generate a unique confirmation code for tracking
    const confirmationCode = `DEL-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`

    // Find and delete user data associated with this Meta user
    // The metaUserId from the signed_request is the app-scoped user ID.
    // We look up workspaces by ig_user_id since that's what we store.
    // Note: We might not find a match if the user never completed OAuth,
    // but we still return success to Meta.
    const { data: workspaces } = await supabaseAdmin
      .from("workspaces")
      .select("id, user_id")
      .or(`ig_user_id.eq.${metaUserId}`)

    if (workspaces && workspaces.length > 0) {
      const userIds = [...new Set(workspaces.map(w => w.user_id))]
      const wsIds = workspaces.map(w => w.id)

      // Delete in dependency order
      if (wsIds.length > 0) {
        await supabaseAdmin.from("message_logs").delete().in("workspace_id", wsIds)
        await supabaseAdmin.from("contacts").delete().in("workspace_id", wsIds)
      }

      for (const userId of userIds) {
        await supabaseAdmin.from("automations").delete().eq("user_id", userId)
        await supabaseAdmin.from("workspaces").delete().eq("user_id", userId)
        await supabaseAdmin.from("subscriptions").delete().eq("user_id", userId)
        await supabaseAdmin.from("users").delete().eq("id", userId)
        // Delete auth user
        await supabaseAdmin.auth.admin.deleteUser(userId)
      }

      console.log(`[data-deletion] Deleted data for ${userIds.length} user(s), ${wsIds.length} workspace(s)`)
    } else {
      console.log(`[data-deletion] No matching workspace found for Meta user ${metaUserId}, returning success anyway`)
    }

    // Log the deletion event for audit
    await supabaseAdmin.from("webhook_events").insert({
      event_type: "data_deletion_request",
      payload: { meta_user_id: metaUserId, confirmation_code: confirmationCode },
      processed: true,
    })

    // Return the response Meta expects
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://givereply.com"
    return NextResponse.json({
      url: `${appUrl}/privacy#data-deletion`,
      confirmation_code: confirmationCode,
    })
  } catch (error) {
    console.error("[data-deletion] Error:", error)
    return NextResponse.json({ error: "Deletion request failed" }, { status: 500 })
  }
}

// Helper: Convert base64url to standard base64
function base64UrlToBase64(base64url: string): string {
  return base64url.replace(/-/g, "+").replace(/_/g, "/") + "==".slice(0, (4 - (base64url.length % 4)) % 4)
}

// Helper: Encode Uint8Array to base64url (no padding)
function base64UrlEncode(data: Uint8Array): string {
  const base64 = btoa(String.fromCharCode(...data))
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}
