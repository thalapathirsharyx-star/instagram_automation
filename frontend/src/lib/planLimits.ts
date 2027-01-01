export type PlanTierId = 'Free' | 'Essential' | 'Pro' | 'Business' | 'Advanced';

export interface PlanEntitlements {
  activeContactsLimit: number;
  instagramAccountsLimit: number;
  teamUsersLimit: number;
  maxAutomationsLimit: number;
  hasBroadcasts: boolean;
  hasFullAi: boolean;
  hasBranding: boolean;
  aiMessagesLimit: number;
}

export interface PlanCatalogEntry {
  id: PlanTierId;
  name: string;
  priceLabel: string;
  priceNote: string;
  summary: string;
  checkoutEnabled: boolean;
  limits: PlanEntitlements;
  features: string[];
}

/**
 * Mirrors `PLAN_LIMITS` in backend/src/Config/PlanLimits.ts so billing cards,
 * Super Admin previews, and frontend feature gates stay aligned.
 */
export const PLAN_CATALOG: Record<PlanTierId, PlanCatalogEntry> = {
  Free: {
    id: 'Free',
    name: 'Free',
    priceLabel: '₹0',
    priceNote: '/ month',
    summary: 'Starter evaluation tier for testing automation.',
    checkoutEnabled: true,
    limits: {
      activeContactsLimit: 25,
      instagramAccountsLimit: 1,
      teamUsersLimit: 1,
      maxAutomationsLimit: 4,
      hasBroadcasts: false,
      hasFullAi: false,
      hasBranding: true,
      aiMessagesLimit: 250,
    },
    features: [
      'Connect 1 IG Account',
      'Basic automations (up to 4)',
      '1 user',
      '25 active contacts / month',
      'Unified inbox',
      'Flazly branding on replies',
    ],
  },
  Essential: {
    id: 'Essential',
    name: 'Essential',
    priceLabel: 'Custom',
    priceNote: 'admin-assigned',
    summary: 'Expanded DM automation volume without branding.',
    checkoutEnabled: false,
    limits: {
      activeContactsLimit: 250,
      instagramAccountsLimit: 2,
      teamUsersLimit: 2,
      maxAutomationsLimit: 999999,
      hasBroadcasts: false,
      hasFullAi: false,
      hasBranding: false,
      aiMessagesLimit: 2500,
    },
    features: [
      'Connect up to 2 IG Accounts',
      'Unlimited automations',
      '2 team users',
      '250 active contacts / month',
      'Unified inbox',
      'No branding on replies',
    ],
  },
  Pro: {
    id: 'Pro',
    name: 'Pro',
    priceLabel: '₹2,499',
    priceNote: '/ month',
    summary: 'For scaling creators and digital businesses.',
    checkoutEnabled: true,
    limits: {
      activeContactsLimit: 2500,
      instagramAccountsLimit: 3,
      teamUsersLimit: 3,
      maxAutomationsLimit: 999999,
      hasBroadcasts: true,
      hasFullAi: true,
      hasBranding: false,
      aiMessagesLimit: 25000,
    },
    features: [
      'Connect 3 IG Accounts',
      'Unlimited automations',
      'Broadcast messaging',
      '3 team users',
      'AI Persona customization',
      'Brain Base (Knowledge)',
      'No branding on replies',
    ],
  },
  Business: {
    id: 'Business',
    name: 'Business',
    priceLabel: '₹5,999',
    priceNote: '/ month',
    summary: 'For high-growth teams and lead qualification.',
    checkoutEnabled: true,
    limits: {
      activeContactsLimit: 7500,
      instagramAccountsLimit: 999,
      teamUsersLimit: 5,
      maxAutomationsLimit: 999999,
      hasBroadcasts: true,
      hasFullAi: true,
      hasBranding: false,
      aiMessagesLimit: 75000,
    },
    features: [
      'Unlimited IG Accounts',
      'Unlimited automations',
      'Broadcast messaging',
      '5 team users',
      'AI Persona customization',
      'Brain Base (Knowledge)',
      'Lead scoring & qualification',
      'No branding on replies',
    ],
  },
  Advanced: {
    id: 'Advanced',
    name: 'Advanced',
    priceLabel: 'Custom',
    priceNote: 'admin-assigned',
    summary: 'Enterprise-scale DM throughput and team capacity.',
    checkoutEnabled: false,
    limits: {
      activeContactsLimit: 25000,
      instagramAccountsLimit: 999,
      teamUsersLimit: 10,
      maxAutomationsLimit: 999999,
      hasBroadcasts: true,
      hasFullAi: true,
      hasBranding: false,
      aiMessagesLimit: 250000,
    },
    features: [
      'Unlimited IG Accounts',
      'Unlimited automations',
      'Broadcast messaging',
      '10 team users',
      '25,000 active contacts / month',
      'AI Persona & Brain Base access',
      'Lead scoring & qualification',
      'No branding on replies',
    ],
  },
};

export const PLAN_ORDER: PlanTierId[] = ['Free', 'Essential', 'Pro', 'Business', 'Advanced'];

export const getPlanMeta = (plan?: string | null): PlanCatalogEntry => {
  if (plan && Object.prototype.hasOwnProperty.call(PLAN_CATALOG, plan)) {
    return PLAN_CATALOG[plan as PlanTierId];
  }
  return PLAN_CATALOG.Free;
};

export const teamSeatsFor = (plan?: string | null) => getPlanMeta(plan).limits.teamUsersLimit;

export const aiMessagesFor = (plan?: string | null) => getPlanMeta(plan).limits.aiMessagesLimit;

export const planHasFullAi = (plan?: string | null) => getPlanMeta(plan).limits.hasFullAi;

export const planHasBroadcasts = (plan?: string | null) => getPlanMeta(plan).limits.hasBroadcasts;
