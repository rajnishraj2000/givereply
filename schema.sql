-- ============================================
-- GiveReply MVP v1 — Database Schema
-- Run in Supabase SQL Editor
-- ============================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==========================================
-- 1. Users (ties to Supabase Auth)
-- ==========================================
CREATE TABLE IF NOT EXISTS public.users (
    id              UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email           VARCHAR(255) UNIQUE NOT NULL,
    name            VARCHAR(255),
    avatar_url      TEXT,
    plan            VARCHAR(50) DEFAULT 'free',
    razorpay_customer_id VARCHAR(255),
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- 2. Workspaces (connected Instagram accounts)
-- ==========================================
CREATE TABLE IF NOT EXISTS public.workspaces (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID REFERENCES public.users(id) ON DELETE CASCADE,
    name            VARCHAR(255) NOT NULL,
    ig_user_id      VARCHAR(255) NOT NULL UNIQUE,
    ig_username     VARCHAR(255),
    ig_access_token TEXT NOT NULL,
    ig_token_expires_at TIMESTAMPTZ,
    ig_profile_pic  TEXT,
    fb_page_id      VARCHAR(255),
    fb_page_token   TEXT,
    is_active       BOOLEAN DEFAULT true,
    dm_count_month  INTEGER DEFAULT 0,
    dm_limit_month  INTEGER DEFAULT 1000,
    dm_reset_at     TIMESTAMPTZ DEFAULT (date_trunc('month', NOW()) + interval '1 month'),
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- 3. Automations
-- ==========================================
CREATE TABLE IF NOT EXISTS public.automations (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    UUID REFERENCES public.workspaces(id) ON DELETE CASCADE,
    user_id         UUID REFERENCES public.users(id) ON DELETE CASCADE,
    name            VARCHAR(255) NOT NULL,
    type            VARCHAR(50) NOT NULL DEFAULT 'comment_to_dm',
    is_active       BOOLEAN DEFAULT true,

    -- Trigger
    trigger_type    VARCHAR(50) NOT NULL DEFAULT 'keyword',
    trigger_keywords TEXT[],
    trigger_post_ids TEXT[],
    trigger_source  VARCHAR(50) NOT NULL DEFAULT 'comment',

    -- Response
    response_message TEXT NOT NULL,
    response_variants TEXT[],
    include_link     BOOLEAN DEFAULT false,
    link_url         TEXT,

    -- Gates (Pro only)
    require_follow   BOOLEAN DEFAULT false,
    require_email    BOOLEAN DEFAULT false,

    -- Follow-up steps (Pro only) — JSON array of {delay_minutes, message}
    follow_up_steps  JSONB DEFAULT '[]'::jsonb,

    -- Stats
    total_triggered  INTEGER DEFAULT 0,
    total_sent       INTEGER DEFAULT 0,
    total_failed     INTEGER DEFAULT 0,

    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- 4. Contacts
-- ==========================================
CREATE TABLE IF NOT EXISTS public.contacts (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    UUID REFERENCES public.workspaces(id) ON DELETE CASCADE,
    ig_user_id      VARCHAR(255) NOT NULL,
    ig_username     VARCHAR(255),
    name            VARCHAR(255),
    email           VARCHAR(255),
    phone           VARCHAR(50),
    is_follower     BOOLEAN,
    first_seen_at   TIMESTAMPTZ DEFAULT NOW(),
    last_seen_at    TIMESTAMPTZ DEFAULT NOW(),
    total_interactions INTEGER DEFAULT 0,
    tags            TEXT[],

    UNIQUE(workspace_id, ig_user_id)
);

-- ==========================================
-- 5. Message Logs
-- ==========================================
CREATE TABLE IF NOT EXISTS public.message_logs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    UUID REFERENCES public.workspaces(id) ON DELETE CASCADE,
    automation_id   UUID REFERENCES public.automations(id) ON DELETE SET NULL,
    contact_id      UUID REFERENCES public.contacts(id) ON DELETE SET NULL,

    ig_comment_id   VARCHAR(255),
    ig_message_id   VARCHAR(255),
    ig_post_id      VARCHAR(255),

    trigger_type    VARCHAR(50),
    trigger_text    TEXT,
    message_sent    TEXT,

    status          VARCHAR(50) DEFAULT 'queued',
    error_message   TEXT,

    sent_at         TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- 6. Subscriptions
-- ==========================================
CREATE TABLE IF NOT EXISTS public.subscriptions (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id                 UUID REFERENCES public.users(id) ON DELETE CASCADE,
    razorpay_subscription_id VARCHAR(255),
    razorpay_payment_id     VARCHAR(255),
    plan                    VARCHAR(50) NOT NULL DEFAULT 'free',
    status                  VARCHAR(50) DEFAULT 'active',
    amount                  INTEGER DEFAULT 0,
    currency                VARCHAR(10) DEFAULT 'INR',
    current_period_start    TIMESTAMPTZ,
    current_period_end      TIMESTAMPTZ,
    created_at              TIMESTAMPTZ DEFAULT NOW(),
    updated_at              TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- 7. Webhook Events (raw log)
-- ==========================================
CREATE TABLE IF NOT EXISTS public.webhook_events (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type      VARCHAR(100),
    payload         JSONB NOT NULL,
    processed       BOOLEAN DEFAULT false,
    processing_error TEXT,
    received_at     TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- Indexes
-- ==========================================
CREATE INDEX IF NOT EXISTS idx_workspaces_user ON public.workspaces(user_id);
CREATE INDEX IF NOT EXISTS idx_workspaces_ig_user ON public.workspaces(ig_user_id);
CREATE INDEX IF NOT EXISTS idx_automations_workspace ON public.automations(workspace_id);
CREATE INDEX IF NOT EXISTS idx_automations_user ON public.automations(user_id);
CREATE INDEX IF NOT EXISTS idx_contacts_workspace ON public.contacts(workspace_id);
CREATE INDEX IF NOT EXISTS idx_message_logs_workspace ON public.message_logs(workspace_id);
CREATE INDEX IF NOT EXISTS idx_message_logs_automation ON public.message_logs(automation_id);
CREATE INDEX IF NOT EXISTS idx_message_logs_created ON public.message_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_subscriptions_user ON public.subscriptions(user_id);

-- ==========================================
-- RLS Policies
-- ==========================================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.automations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webhook_events ENABLE ROW LEVEL SECURITY;

-- Users: own row only
DROP POLICY IF EXISTS "users_select_own" ON public.users;
CREATE POLICY "users_select_own" ON public.users
  FOR SELECT TO authenticated
  USING (id = auth.uid());

DROP POLICY IF EXISTS "users_update_own" ON public.users;
CREATE POLICY "users_update_own" ON public.users
  FOR UPDATE TO authenticated
  USING (id = auth.uid());

-- Workspaces: own rows only
DROP POLICY IF EXISTS "workspaces_all_own" ON public.workspaces;
CREATE POLICY "workspaces_all_own" ON public.workspaces
  FOR ALL TO authenticated
  USING (user_id = auth.uid());

-- Automations: own rows only
DROP POLICY IF EXISTS "automations_all_own" ON public.automations;
CREATE POLICY "automations_all_own" ON public.automations
  FOR ALL TO authenticated
  USING (user_id = auth.uid());

-- Contacts: via workspace ownership
DROP POLICY IF EXISTS "contacts_all_own" ON public.contacts;
CREATE POLICY "contacts_all_own" ON public.contacts
  FOR ALL TO authenticated
  USING (workspace_id IN (SELECT id FROM public.workspaces WHERE user_id = auth.uid()));

-- Message logs: via workspace ownership
DROP POLICY IF EXISTS "message_logs_all_own" ON public.message_logs;
CREATE POLICY "message_logs_all_own" ON public.message_logs
  FOR ALL TO authenticated
  USING (workspace_id IN (SELECT id FROM public.workspaces WHERE user_id = auth.uid()));

-- Subscriptions: own rows only
DROP POLICY IF EXISTS "subscriptions_all_own" ON public.subscriptions;
CREATE POLICY "subscriptions_all_own" ON public.subscriptions
  FOR ALL TO authenticated
  USING (user_id = auth.uid());

-- Monthly DM counter reset function
CREATE OR REPLACE FUNCTION public.reset_monthly_dm_counts()
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE public.workspaces
  SET dm_count_month = 0,
      dm_reset_at = date_trunc('month', NOW()) + interval '1 month'
  WHERE dm_reset_at <= NOW();
END;
$$;
