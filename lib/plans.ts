// Plan definitions and limit enforcement
export interface PlanConfig {
  name: string
  displayName: string
  price: number
  currency: string
  maxAccounts: number
  dmLimit: number           // 0 = unlimited
  hasFollowGate: boolean
  hasFollowUp: boolean
  hasBranding: boolean      // "Powered by GiveReply" in DMs
}

export const PLANS: Record<string, PlanConfig> = {
  free: {
    name: "free",
    displayName: "Free",
    price: 0,
    currency: "INR",
    maxAccounts: 1,
    dmLimit: 1000,
    hasFollowGate: false,
    hasFollowUp: false,
    hasBranding: true,
  },
  pro: {
    name: "pro",
    displayName: "Pro",
    price: 299,
    currency: "INR",
    maxAccounts: 2,
    dmLimit: 0, // unlimited
    hasFollowGate: true,
    hasFollowUp: true,
    hasBranding: false,
  },
}

export function getPlanConfig(plan: string): PlanConfig {
  return PLANS[plan] || PLANS.free
}

export function canAddAccount(plan: string, currentCount: number): boolean {
  const config = getPlanConfig(plan)
  return currentCount < config.maxAccounts
}

export function canSendDM(plan: string, monthlyCount: number): boolean {
  const config = getPlanConfig(plan)
  if (config.dmLimit === 0) return true
  return monthlyCount < config.dmLimit
}

export function canUseFollowGate(plan: string): boolean {
  return getPlanConfig(plan).hasFollowGate
}

export function canUseFollowUp(plan: string): boolean {
  return getPlanConfig(plan).hasFollowUp
}

export function getDMUsagePercent(plan: string, monthlyCount: number): number {
  const config = getPlanConfig(plan)
  if (config.dmLimit === 0) return 0
  return Math.min(100, Math.round((monthlyCount / config.dmLimit) * 100))
}
