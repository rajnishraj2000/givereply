-- ============================================
-- Migration: Razorpay → Dodo Payments
-- Run in Supabase SQL Editor
-- ============================================

-- 1. Add new Dodo Payments columns to users table
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS dodo_customer_id VARCHAR(255);

-- 2. Add new Dodo Payments columns to subscriptions table
ALTER TABLE public.subscriptions
  ADD COLUMN IF NOT EXISTS dodo_subscription_id VARCHAR(255),
  ADD COLUMN IF NOT EXISTS dodo_payment_id VARCHAR(255);

-- NOTE: Old razorpay_* columns are kept for historical data.
-- You can drop them later once you've confirmed everything works:
--
-- ALTER TABLE public.users DROP COLUMN IF EXISTS razorpay_customer_id;
-- ALTER TABLE public.subscriptions DROP COLUMN IF EXISTS razorpay_subscription_id;
-- ALTER TABLE public.subscriptions DROP COLUMN IF EXISTS razorpay_payment_id;

