# GiveReply (`AutoDM-mvp-v1`)

**GiveReply** is an Instagram DM automation platform built for creators and businesses. When followers comment a keyword (or any comment) on an Instagram post/Reel, or send a matching DM keyword, GiveReply responds automatically via the official Instagram Graph API (`v24.0`) — supporting public comment replies, link delivery, **Follower Gates**, **delayed follow-up sequences**, and an automatic **Contact CRM**.

Built with **Next.js 16 (App Router)**, **Supabase**, **Upstash (QStash + Redis)**, **Dodo Payments**, and configured for Edge runtime deployment on **Cloudflare Pages**.

---

## Features

- **Comment → DM Automation**: Monitor all posts/Reels or target a specific post. Trigger on specific keywords (case-insensitive word-boundary matching) or any comment.
- **DM Keyword Triggers**: Automatically reply to inbound Direct Messages matching configured keywords, plus built-in `STOP`/`UNSUBSCRIBE` opt-out and `START`/`SUBSCRIBE` opt-in handling.
- **Anti-Spam & Rate Safety**:
  - Randomized organic jitter delay (`800ms–1800ms`) before replying.
  - Pool of 18+ varied public comment reply templates (`PUBLIC_REPLY_TEMPLATES`) to avoid duplicate-comment spam flags.
  - 45-second per-contact anti-flooding cooldown and bot-to-bot loop prevention across connected workspaces.
  - Sliding-window rate limiter (`1 DM per 5 seconds per workspace`) backed by Upstash Redis.
- **Follower Gate (Pro)**: Checks follower status (`is_user_follow_business`) before unlocking content. Sends an interactive card with **Follow** and **I Followed! ✅** postback buttons, and also accepts text confirmation replies (`DONE`, `I followed`, etc.).
- **Automated Follow-Up Sequences (Pro)**: Schedule time-delayed follow-up DMs (`30m` to `48h`) via Upstash QStash with per-recipient deduplication and idempotency tags.
- **Contact CRM & CSV Export**: Captures Instagram usernames, interaction counts, follower status, and emails extracted from DMs, with search, pagination, and one-click CSV export.
- **Multi-Account Instagram Workspaces**: Native Instagram Business Login OAuth (`instagram_business_basic`, `instagram_business_manage_comments`, `instagram_business_manage_messages`) with automatic webhook subscription.
- **Subscription Billing (Dodo Payments)**:
  - **Free Plan (`$0/month`)**: 1 Instagram account, 1,000 DMs/month, Comment → DM automation, Contact CRM, `"— Powered by GiveReply"` DM footer.
  - **Pro Plan (`$5/month` or `$48/year` — `$4/mo`, 20% off)**: 2 Instagram accounts, unlimited DMs, Follower Gate, Follow-Up Messages, branding removed.
- **Public Marketing & Free Tool Pages**: Landing page, feature deep-dives (`/features/comment-to-dm`, `/features/follower-gate`), comparisons (`/compare/manychat`, `/compare/linktree`), a free DM Script Generator (`/tools/instagram-dm-script-generator`), legal pages, `sitemap.xml`, `robots.txt`, and `llms.txt` / `llms-full.txt`.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework** | Next.js `16.0.10` (App Router), React `19.2.0`, TypeScript `5` |
| **Styling & UI** | Tailwind CSS `v4`, Radix UI primitives, Lucide React, Recharts, Sonner |
| **Hosting / Runtime** | Cloudflare Pages (`@cloudflare/next-on-pages`), Edge Runtime (`export const runtime = 'edge'`) |
| **Database & Auth** | Supabase (PostgreSQL + Row Level Security, Email/Password & Google OAuth) |
| **Queue & Cache** | Upstash QStash (async webhook processing & delayed follow-ups), Upstash Redis (webhook pre-filtering & rate limiting) |
| **Instagram Integration** | Meta / Instagram Graph API (`v24.0`) |
| **Billing** | Dodo Payments (`dodopayments`, `@dodopayments/nextjs`) |

---

## Architecture & Request Flow

### 1. Instagram Webhook Pipeline

1. **Ingress (`POST /api/instagram/webhook`)**:
   - Verifies Meta `x-hub-signature-256` using `INSTAGRAM_APP_SECRET` (via Web Crypto HMAC-SHA256 in `lib/edge-crypto.ts`).
   - Ignores read receipts, deliveries, message echoes, and self-comments.
   - Pre-filters comment events against a 5-minute Upstash Redis cache (`lib/webhook-cache.ts`) to skip unmatched comments before touching the queue or database.
   - Logs incoming payloads to `public.webhook_events` in Supabase.
   - Enqueues the payload to **Upstash QStash** (`POST /api/qstash/process-webhook`), falling back to direct synchronous execution if `QSTASH_TOKEN` is unset or fails.
2. **Processing (`lib/webhook-processor.ts`)**:
   - Resolves workspace and syncs user plan (`syncUserPlan` in `lib/sync-plan.ts`, auto-downgrading expired Pro subscriptions).
   - Enforces monthly DM quota (`1,000` on Free, unlimited on Pro) and workspace rate limiting (`canSendDMNow` in `lib/rate-limit.ts`).
   - Dispatches comment replies, Follow Gate cards, postback unlocks, DM keyword responses, and schedules delayed follow-ups (`POST /api/qstash/send-followup`).

### 2. Subscription Billing Pipeline (Dodo Payments)

1. User selects Monthly (`$5/mo`) or Yearly (`$48/yr`, 20% off) and clicks **Upgrade to Pro** on `/dashboard/billing`.
2. Client calls `POST /api/billing/create-order` with `{ interval }`, which creates a Dodo Payments checkout session (`POST /checkouts`) for `DODO_PAYMENTS_PRODUCT_ID_PRO` (monthly) or `DODO_PAYMENTS_PRODUCT_ID_PRO_YEARLY` (yearly) with `user_id` + `billing_interval` metadata and returns `checkout_url`.
3. User completes payment on Dodo's hosted checkout and returns to `/dashboard/billing?subscription_id=...`.
4. Client calls `POST /api/billing/verify-payment` to verify active status with Dodo's API, update `public.users.plan = 'pro'`, insert into `public.subscriptions`, and set workspace `dm_limit_month = 0` (unlimited).
5. `POST /api/billing/webhook` verifies Dodo Standard Webhooks signatures (`webhook-id`, `webhook-timestamp`, `webhook-signature`) via `Webhooks` from `@dodopayments/nextjs`, logs events to `webhook_events`, and handles `subscription.active`, `subscription.renewed`, `subscription.cancelled`, `subscription.expired`, `subscription.failed`, `payment.succeeded`, and `payment.failed`.

---

## Project Structure

```text
.
├── app/
│   ├── (auth)/                   # Login & Signup pages (Email + Google OAuth)
│   ├── api/
│   │   ├── auth/                 # OAuth callback, account deletion, Meta data-deletion webhook
│   │   ├── automations/          # CRUD API for automations
│   │   ├── billing/              # Dodo Payments create-order, verify-payment, webhook, sync
│   │   ├── contacts/             # Paginated contacts & CSV export API
│   │   ├── debug/webhooks/       # Authenticated webhook health & diagnostics endpoint
│   │   ├── instagram/            # OAuth connect/callback, media, subscribe, webhook
│   │   └── qstash/               # QStash workers: process-webhook & send-followup
│   ├── compare/                  # /compare/manychat, /compare/linktree
│   ├── dashboard/                # Protected app: overview, automations, accounts, contacts, billing, settings
│   ├── features/                 # /features/comment-to-dm, /features/follower-gate
│   ├── tools/                    # /tools/instagram-dm-script-generator
│   ├── privacy/ refunds/ terms/  # Legal pages
│   ├── layout.tsx                # Root metadata, theme bootstrap, structured data
│   ├── page.tsx                  # Landing page
│   ├── robots.ts                 # Crawler & AI bot rules
│   └── sitemap.ts                # XML sitemap
├── components/                   # Logo, ThemeProvider, JSON-LD structured data
├── lib/
│   ├── supabase/                 # client.ts (browser), server.ts (SSR), admin.ts (service role)
│   ├── dodo.ts                   # Dodo Payments environment, product ID, and interval helpers
│   ├── edge-crypto.ts            # Web Crypto HMAC-SHA256, timingSafeEqual, Base64
│   ├── instagram-api.ts          # Meta Graph API v24.0 client
│   ├── plans.ts                  # Free & Pro plan definitions and limit helpers
│   ├── rate-limit.ts             # Upstash Redis sliding-window rate limiter
│   ├── sync-plan.ts              # Subscription expiration check & auto-downgrade
│   ├── utils.ts                  # Shared formatting helpers
│   ├── webhook-cache.ts          # Redis-backed automation pre-filter cache
│   └── webhook-processor.ts      # Core comment, postback, and DM automation engine
├── public/                       # Static assets, llms.txt, llms-full.txt, security.txt
├── middleware.ts                 # Supabase session refresh, route protection, security headers
├── schema.sql                    # PostgreSQL schema, indexes, and RLS policies
├── next.config.mjs               # Next.js config
└── package.json                  # Dependencies & scripts
```

---

## Getting Started

### Prerequisites

- **Node.js** `22+` and `npm`
- **Supabase** project (with Auth enabled for Email and/or Google OAuth)
- **Meta Developer App** configured for Instagram Business Login and Instagram Webhooks
- **Upstash** account (Redis REST database + QStash token/signing keys)
- **Dodo Payments** account (Test Mode or Live Mode recurring USD products for Monthly `$5/month` and Yearly `$48/year`)

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up the Database

1. Open your Supabase project's **SQL Editor**.
2. Run [`schema.sql`](schema.sql) to create all tables (`users`, `workspaces`, `automations`, `contacts`, `subscriptions`, `webhook_events`), indexes, Row Level Security (RLS) policies, and `reset_monthly_dm_counts()`.

### 3. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase public anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Supabase service role key (used server-side in `lib/supabase/admin.ts`) |
| `QSTASH_TOKEN` | Recommended | Upstash QStash token (falls back to direct webhook processing if `xxx` or unset) |
| `QSTASH_CURRENT_SIGNING_KEY` | With QStash | Current signing key for `verifySignatureAppRouter` |
| `QSTASH_NEXT_SIGNING_KEY` | With QStash | Next signing key for QStash signature rotation |
| `QSTASH_URL` | Optional | Regional QStash endpoint (e.g. `https://qstash-eu-central-1.upstash.io`) |
| `UPSTASH_REDIS_REST_URL` | Recommended | Upstash Redis REST URL for rate limiting and webhook keyword caching |
| `UPSTASH_REDIS_REST_TOKEN` | Recommended | Upstash Redis REST token |
| `NEXT_PUBLIC_INSTAGRAM_APP_ID` | Yes | Instagram / Meta App ID for OAuth |
| `INSTAGRAM_APP_SECRET` | Yes | Meta App Secret for token exchange and webhook signature verification |
| `INSTAGRAM_WEBHOOK_VERIFY_TOKEN` | Yes | Custom verification token for Meta webhook `GET` challenge |
| `DISABLE_WEBHOOK_SIGNATURE_CHECK` | Optional | Set to `true` only for local debugging to bypass Meta signature validation |
| `DODO_PAYMENTS_API_KEY` | Yes | Dodo Payments API secret key |
| `DODO_PAYMENTS_WEBHOOK_KEY` | Yes | Dodo Payments webhook secret (`whsec_...`) |
| `DODO_PAYMENTS_PRODUCT_ID_PRO` | Yes | Dodo Payments recurring USD product ID for the Monthly Pro plan (`$5/month`) |
| `DODO_PAYMENTS_PRODUCT_ID_PRO_YEARLY` | Yes | Dodo Payments recurring USD product ID for the Yearly Pro plan (`$48/year`, 20% off) |
| `DODO_PAYMENTS_RETURN_URL` | Yes | Post-checkout redirect URL (e.g. `http://localhost:3000/dashboard/billing`) |
| `DODO_PAYMENTS_ENVIRONMENT` | Yes | `test_mode` (development) or `live_mode` (production) |
| `NEXT_PUBLIC_APP_URL` | Yes | Public base URL (`http://localhost:3000` locally, `https://givereply.com` in prod) |

### 4. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). To test Instagram or Dodo Payments webhooks locally, expose port `3000` with a tunnel (e.g. `ngrok`) and set `NEXT_PUBLIC_APP_URL` to your tunnel URL.

---

## API Routes Overview

| Route | Methods | Purpose |
| --- | --- | --- |
| `/api/auth/callback` | `GET` | Supabase OAuth/email callback; creates initial user row on first login |
| `/api/auth/delete-account` | `POST` | Authenticated cascade account deletion (`{ confirmation: "DELETE" }`) |
| `/api/auth/data-deletion` | `POST` | Meta `signed_request` data deletion callback |
| `/api/instagram/connect` | `GET` | Initiates Instagram Business OAuth flow |
| `/api/instagram/callback` | `GET` | Exchanges OAuth code for long-lived token, saves workspace, subscribes webhooks |
| `/api/instagram/media` | `GET` | Fetches recent Instagram posts/Reels for a workspace |
| `/api/instagram/refresh` | `POST` | Proactively refreshes expiring 60-day Instagram tokens and flags expired ones |
| `/api/instagram/subscribe` | `POST` | Manually re-subscribes active workspaces to Instagram webhook fields |
| `/api/instagram/webhook` | `GET`, `POST` | Meta webhook verification & incoming event ingestion |
| `/api/qstash/process-webhook` | `POST` | QStash consumer that executes `processInstagramWebhook` |
| `/api/qstash/send-followup` | `POST` | QStash consumer that sends delayed Pro follow-up DMs |
| `/api/automations` | `GET`, `POST`, `PATCH`, `DELETE` | Authenticated CRUD for user automations |
| `/api/contacts` | `GET` | Paginated contacts query (`?format=csv` for CSV download) |
| `/api/billing/create-order` | `POST` | Creates a Dodo Payments subscription checkout link |
| `/api/billing/verify-payment` | `POST` | Verifies Dodo `subscription_id` and activates Pro plan |
| `/api/billing/webhook` | `POST` | Dodo Payments subscription lifecycle webhook handler |
| `/api/billing/sync` | `GET` | Syncs current plan and auto-downgrades expired Pro plans |
| `/api/debug/webhooks` | `GET` | Authenticated diagnostics for env config, subscriptions, and recent webhook logs |

> **Security Note (`middleware.ts`)**: `middleware.ts` enforces Supabase session authentication on `/dashboard/*`, `/api/billing/*` (excluding `/api/billing/webhook`, which is verified by Dodo cryptographic webhook signature), `/api/automations/*`, `/api/contacts/*`, `/api/instagram/connect`, `/api/instagram/media`, `/api/instagram/subscribe`, `/api/debug/*`, and `/api/auth/delete-account`. Both `/api/qstash/process-webhook` and `/api/qstash/send-followup` enforce Upstash QStash signature verification.

---

## Scripts & Deployment

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production Next.js bundle |
| `npm run build:cf` | Build for Cloudflare Pages using `@cloudflare/next-on-pages` |
| `npm run start` | Start Next.js production server |
| `npm run lint` | Run ESLint across the repository |

### Cloudflare Pages Checklist

1. Configure all production environment variables in Cloudflare Pages (with `NEXT_PUBLIC_APP_URL=https://your-domain.com`, `DODO_PAYMENTS_ENVIRONMENT=live_mode`, and `DODO_PAYMENTS_RETURN_URL=https://your-domain.com/dashboard/billing`).
2. Configure Meta App OAuth Redirect URI (`https://your-domain.com/api/instagram/callback`), Webhook Callback URL (`https://your-domain.com/api/instagram/webhook`), and Data Deletion Callback URL (`https://your-domain.com/api/auth/data-deletion`).
3. Configure Dodo Payments Webhook endpoint (`https://your-domain.com/api/billing/webhook`) for `subscription.active`, `subscription.renewed`, `subscription.cancelled`, `subscription.expired`, `subscription.failed`, `payment.succeeded`, and `payment.failed`.
