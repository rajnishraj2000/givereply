import { PLANS, type BillingInterval } from "@/lib/plans"

const DAY_MS = 24 * 60 * 60 * 1000

/**
 * Resolves the Dodo Payments API base URL for the configured environment.
 */
export function getDodoBaseUrl(): string {
  const environment = process.env.DODO_PAYMENTS_ENVIRONMENT || "test_mode"
  return environment === "live_mode"
    ? "https://live.dodopayments.com"
    : "https://test.dodopayments.com"
}

/**
 * Checks whether an environment credential is set and not a sample placeholder.
 */
export function isConfiguredEnvValue(value: string | undefined): value is string {
  return Boolean(value && !value.startsWith("your_"))
}

/**
 * Returns configured Dodo Payments Pro product IDs for monthly and yearly plans.
 */
export function getDodoProProductIds(): {
  monthlyProductId: string | undefined
  yearlyProductId: string | undefined
} {
  const monthlyRaw =
    process.env.DODO_PAYMENTS_PRODUCT_ID_PRO_MONTHLY ||
    process.env.DODO_PAYMENTS_PRODUCT_ID_PRO
  const yearlyRaw = process.env.DODO_PAYMENTS_PRODUCT_ID_PRO_YEARLY

  return {
    monthlyProductId: isConfiguredEnvValue(monthlyRaw) ? monthlyRaw : undefined,
    yearlyProductId: isConfiguredEnvValue(yearlyRaw) ? yearlyRaw : undefined,
  }
}

/**
 * Normalizes any requested billing interval input to a valid BillingInterval.
 */
export function parseBillingInterval(input: unknown): BillingInterval {
  return input === "yearly" ? "yearly" : "monthly"
}

/**
 * Determines whether a Dodo subscription payload represents an annual plan.
 */
export function isYearlyDodoSubscription(data: {
  product_id?: unknown
  payment_frequency_interval?: unknown
  metadata?: Record<string, unknown> | null
}): boolean {
  const { monthlyProductId, yearlyProductId } = getDodoProProductIds()
  if (yearlyProductId && data.product_id === yearlyProductId) {
    return true
  }
  if (monthlyProductId && data.product_id === monthlyProductId) {
    return false
  }

  // payment_frequency_interval is the billing cadence ("Month" | "Year");
  // subscription_period_interval is the overall contract duration (e.g. 20 Years) and must not be used here.
  const freq = String(data.payment_frequency_interval || "").toLowerCase()
  if (freq === "year") {
    return true
  }
  if (freq === "month" || freq === "week" || freq === "day") {
    return false
  }

  return data.metadata?.billing_interval === "yearly"
}

/**
 * Computes subscription storage fields from a Dodo subscription object or webhook data.
 */
export function extractSubscriptionPeriodAndAmount(data: {
  product_id?: unknown
  payment_frequency_interval?: unknown
  metadata?: Record<string, unknown> | null
  previous_billing_date?: unknown
  next_billing_date?: unknown
  currency?: unknown
}) {
  const isYearly = isYearlyDodoSubscription(data)
  const fallbackDays = isYearly ? 365 : 30

  const startDate = parseValidIsoDate(data.previous_billing_date) || new Date().toISOString()
  const parsedEndDate = parseValidIsoDate(data.next_billing_date)
  const endDate =
    parsedEndDate && Date.parse(parsedEndDate) > Date.now()
      ? parsedEndDate
      : new Date(Date.now() + fallbackDays * DAY_MS).toISOString()

  return {
    isYearly,
    billingInterval: (isYearly ? "yearly" : "monthly") as BillingInterval,
    amount: isYearly ? PLANS.pro.yearlyPrice : PLANS.pro.price,
    currency: typeof data.currency === "string" && data.currency ? data.currency : PLANS.pro.currency,
    currentPeriodStart: startDate,
    currentPeriodEnd: endDate,
  }
}

function parseValidIsoDate(value: unknown): string | null {
  if (typeof value !== "string" || !value) return null
  const ms = Date.parse(value)
  if (Number.isNaN(ms)) return null
  return new Date(ms).toISOString()
}
