import type { LucideIcon } from 'lucide-react';
import {
  Activity,
  Book,
  ClipboardList,
  CreditCard,
  DollarSign,
  IndianRupee,
  Key,
  LayoutDashboard,
  MessageCircle,
  MessageSquare,
  Settings,
  Shield,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';

export interface NavItemConfig {
  label: string;
  to: string;
  icon: LucideIcon;
  ownerOnly?: boolean;
  proGated?: boolean;
}

export interface NavGroupConfig {
  id: string;
  label: string;
  items: NavItemConfig[];
}

export interface BreadcrumbCrumb {
  label: string;
  to?: string;
}

export interface RouteMeta {
  title: string;
  group: string;
  crumbs: BreadcrumbCrumb[];
}

export const SUPER_ADMIN_NAV_GROUPS: NavGroupConfig[] = [
  {
    id: 'overview',
    label: 'Overview',
    items: [
      { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
      { label: 'Revenue', to: '/admin/revenue', icon: IndianRupee },
      { label: 'Activity log', to: '/admin/activity', icon: ClipboardList },
    ],
  },
  {
    id: 'management',
    label: 'Management',
    items: [
      { label: 'Clients', to: '/admin/clients', icon: Users },
      { label: 'API usage', to: '/admin/usage', icon: Activity },
      { label: 'Plan pricing', to: '/admin/pricing', icon: DollarSign },
      { label: 'LLM API keys', to: '/admin/llm-keys', icon: Key },
      { label: 'Settings', to: '/settings', icon: Settings },
    ],
  },
];

export const CLIENT_NAV_GROUPS: NavGroupConfig[] = [
  {
    id: 'conversations',
    label: 'Conversations',
    items: [
      { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
      { label: 'Inbox', to: '/inbox', icon: MessageSquare },
      { label: 'Comments', to: '/comments-manager', icon: MessageCircle },
      { label: 'Leads', to: '/leads', icon: Users },
    ],
  },
  {
    id: 'automation',
    label: 'Automation',
    items: [
      { label: 'Brain base', to: '/knowledge', icon: Book },
      { label: 'Automation', to: '/automation', icon: Zap },
      { label: 'AI persona', to: '/ai-settings', icon: Sparkles, ownerOnly: true, proGated: true },
    ],
  },
  {
    id: 'account',
    label: 'Account',
    items: [
      { label: 'Instagram connection', to: '/meta-integration', icon: Shield },
      { label: 'Team', to: '/team', icon: Users, ownerOnly: true },
      { label: 'Billing', to: '/billing', icon: CreditCard, ownerOnly: true },
      { label: 'Settings', to: '/settings', icon: Settings },
    ],
  },
];

const NESTED_ROUTE_META: Record<string, RouteMeta> = {
  '/knowledge/upload': {
    title: 'Upload a document',
    group: 'Automation',
    crumbs: [
      { label: 'Automation' },
      { label: 'Brain base', to: '/knowledge' },
      { label: 'Upload a document' },
    ],
  },
  '/knowledge/add-faq': {
    title: 'Add a question',
    group: 'Automation',
    crumbs: [
      { label: 'Automation' },
      { label: 'Brain base', to: '/knowledge' },
      { label: 'Add a question' },
    ],
  },
  '/knowledge/add-fact': {
    title: 'Add a fact',
    group: 'Automation',
    crumbs: [
      { label: 'Automation' },
      { label: 'Brain base', to: '/knowledge' },
      { label: 'Add a fact' },
    ],
  },
  '/team/add': {
    title: 'Add a teammate',
    group: 'Account',
    crumbs: [
      { label: 'Account' },
      { label: 'Team', to: '/team' },
      { label: 'Add a teammate' },
    ],
  },
  '/automation/triggers/new': {
    title: 'New comment trigger',
    group: 'Automation',
    crumbs: [
      { label: 'Automation', to: '/automation' },
      { label: 'New comment trigger' },
    ],
  },
  '/broadcasts': {
    title: 'Broadcasts',
    group: 'Automation',
    crumbs: [{ label: 'Automation' }, { label: 'Broadcasts' }],
  },
};

const ROUTE_PAGE_TITLES: Record<string, string> = {
  '/admin/dashboard': 'Platform overview',
  '/admin/usage': 'AI usage by client',
  '/admin/llm-keys': 'LLM providers',
};

export function getNavGroups(roleCode?: string): NavGroupConfig[] {
  if (roleCode === 'SUPER_ADMIN') {
    return SUPER_ADMIN_NAV_GROUPS;
  }

  return CLIENT_NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.ownerOnly || roleCode === 'CLIENT_ADMIN'),
  })).filter((group) => group.items.length > 0);
}

export function getRouteMeta(pathname: string, roleCode?: string): RouteMeta {
  const normalized = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;

  if (NESTED_ROUTE_META[normalized]) {
    return NESTED_ROUTE_META[normalized];
  }

  if (normalized.startsWith('/admin/clients/') && normalized.endsWith('/subscription')) {
    return {
      title: 'Manage subscription',
      group: 'Management',
      crumbs: [
        { label: 'Management' },
        { label: 'Clients', to: '/admin/clients' },
        { label: 'Manage subscription' },
      ],
    };
  }

  if (normalized.startsWith('/automation/triggers/')) {
    return {
      title: 'Edit comment trigger',
      group: 'Automation',
      crumbs: [
        { label: 'Automation', to: '/automation' },
        { label: 'Edit comment trigger' },
      ],
    };
  }

  const groups = getNavGroups(roleCode);
  for (const group of groups) {
    for (const item of group.items) {
      if (normalized === item.to || normalized.startsWith(`${item.to}/`)) {
        const displayTitle = ROUTE_PAGE_TITLES[item.to] || item.label;
        return {
          title: displayTitle,
          group: group.label,
          crumbs: [{ label: group.label }, { label: displayTitle }],
        };
      }
    }
  }

  const isSuperAdmin = roleCode === 'SUPER_ADMIN';
  return {
    title: isSuperAdmin ? 'Platform overview' : 'Dashboard',
    group: isSuperAdmin ? 'Overview' : 'Conversations',
    crumbs: [
      { label: isSuperAdmin ? 'Overview' : 'Conversations' },
      { label: isSuperAdmin ? 'Platform overview' : 'Dashboard' },
    ],
  };
}
