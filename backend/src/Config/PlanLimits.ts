export interface PaidPlanPricing {
  plan: 'Pro' | 'Business';
  amountInr: number;
  amountPaise: number;
}

export const PAID_PLAN_PRICING_INR: Record<string, PaidPlanPricing> = {
  Pro: { plan: 'Pro', amountInr: 2499, amountPaise: 249900 },
  Business: { plan: 'Business', amountInr: 5999, amountPaise: 599900 },
};

export function getPaidPlanPricing(plan?: string): PaidPlanPricing | null {
  if (!plan) return null;
  return PAID_PLAN_PRICING_INR[plan] || null;
}

export interface PlanLimits {
  activeContactsLimit: number;
  instagramAccountsLimit: number;
  teamUsersLimit: number;
  maxAutomationsLimit: number;
  hasBroadcasts: boolean;
  hasFullAi: boolean;
  hasBranding: boolean;
  aiMessagesLimit: number;
}

export const PLAN_LIMITS: Record<string, PlanLimits> = {
  Free: {
    activeContactsLimit: 25,
    instagramAccountsLimit: 1,
    teamUsersLimit: 1,
    maxAutomationsLimit: 4,
    hasBroadcasts: false,
    hasFullAi: false,
    hasBranding: true,
    aiMessagesLimit: 250,
  },
  Essential: {
    activeContactsLimit: 250,
    instagramAccountsLimit: 2,
    teamUsersLimit: 2,
    maxAutomationsLimit: 999999, // unlimited
    hasBroadcasts: false,
    hasFullAi: false,
    hasBranding: false,
    aiMessagesLimit: 2500,
  },
  Pro: {
    activeContactsLimit: 2500,
    instagramAccountsLimit: 3,
    teamUsersLimit: 3,
    maxAutomationsLimit: 999999,
    hasBroadcasts: true,
    hasFullAi: true,
    hasBranding: false,
    aiMessagesLimit: 25000,
  },
  Business: {
    activeContactsLimit: 7500,
    instagramAccountsLimit: 999, // unlimited
    teamUsersLimit: 5,
    maxAutomationsLimit: 999999,
    hasBroadcasts: true,
    hasFullAi: true,
    hasBranding: false,
    aiMessagesLimit: 75000,
  },
  Advanced: {
    activeContactsLimit: 25000,
    instagramAccountsLimit: 999,
    teamUsersLimit: 10,
    maxAutomationsLimit: 999999,
    hasBroadcasts: true,
    hasFullAi: true,
    hasBranding: false,
    aiMessagesLimit: 250000,
  },
};

export const VALID_PLAN_NAMES = Object.keys(PLAN_LIMITS);

export function isValidPlanName(plan?: string): boolean {
  return Boolean(plan && Object.prototype.hasOwnProperty.call(PLAN_LIMITS, plan));
}

export function getPlanLimits(plan?: string): PlanLimits {
  return (plan && PLAN_LIMITS[plan]) || PLAN_LIMITS.Free;
}
