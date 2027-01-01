import api from '../lib/axios';
import type { ApiResponse, PaginationMeta } from '../models/crm.models';
import type { PlanEntitlements, PlanTierId } from '../lib/planLimits';

export interface CompanyAdminData {
  id: string;
  name: string;
  email: string;
  status: boolean;
  created_on: string;
  userCount: number;
  leadCount: number;
  country?: { name: string };
  currency?: { code: string };
  plan: string;
  plan_expires_at: string | null;
  monthly_ai_usage: number;
  subscription_status?: string;
  current_period_start?: string | null;
  current_period_end?: string | null;
  is_complimentary?: boolean;
}

export interface AdminCompaniesQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: 'all' | 'active' | 'suspended';
  plan?: string;
  paidOnly?: boolean;
  sortBy?: 'created_on' | 'name' | 'plan' | 'monthly_ai_usage' | 'userCount' | 'leadCount';
  sortOrder?: 'ASC' | 'DESC';
}

export interface AdminCompaniesPaginatedResponse {
  Data: CompanyAdminData[];
  Pagination: PaginationMeta;
}

export interface AdminRevenueSummaryData {
  totalAccounts: number;
  paidClients: number;
  complimentaryClients: number;
  mrr: number;
  arr: number;
  conversionRate: number;
  planDistribution: Array<{
    plan: string;
    count: number;
    complimentaryCount: number;
    monthlyPriceInr: number;
    monthlyRevenueInr: number;
  }>;
}

export interface AdminActivityEvent {
  id: string;
  type: 'new_client' | 'plan_upgrade' | 'high_usage';
  title: string;
  description: string;
  timestamp: string;
  plan?: string;
  company_name?: string;
  company_email?: string;
  severity?: 'warning' | 'critical' | null;
}

export interface AdminActivityResponse {
  Type: string;
  Data: AdminActivityEvent[];
  Pagination: PaginationMeta;
  Summary: {
    newClientCount: number;
    planUpgradeCount: number;
    highUsageCount: number;
  };
}

export interface LLMKeysData {
  openai: string;
  gemini: string;
  groq: string;
  active_provider: string;
  active_model: string;
}

export type SubscriptionChangeSource =
  | 'admin_manual'
  | 'admin_complimentary'
  | 'razorpay'
  | 'client_downgrade'
  | 'cron_expired';

export type SubscriptionStatusValue = 'active' | 'expired' | 'cancelled';

export interface AdminClientSubscriptionCompany {
  id: string;
  name: string;
  email: string;
  status: boolean;
  plan: PlanTierId | string;
  plan_expires_at: string | null;
  monthly_ai_usage: number;
  ai_usage_reset_month?: string | null;
  country?: { name: string };
  currency?: { code: string };
}

export interface AdminClientSubscriptionRecord {
  id: string;
  company_id: string;
  plan_id: string;
  subscription_status: string;
  current_period_start: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  payment_provider_subscription_id: string | null;
}

export interface SubscriptionHistoryEntry {
  id: string;
  company_id: string;
  changed_by_user_id: string | null;
  changed_by_email: string | null;
  source: SubscriptionChangeSource;
  previous_plan: string | null;
  new_plan: string;
  previous_status: string | null;
  new_status: string;
  is_complimentary: boolean;
  period_start: string | null;
  period_end: string | null;
  usage_reset: boolean;
  reason: string | null;
  created_on: string;
}

export interface AdminClientSubscriptionDetail {
  company: AdminClientSubscriptionCompany;
  subscription: AdminClientSubscriptionRecord | null;
  is_complimentary: boolean;
  latest_change: SubscriptionHistoryEntry | null;
  limits: PlanEntitlements;
  available_plans: PlanTierId[];
  plan_limits_map: Record<PlanTierId, PlanEntitlements>;
  history: SubscriptionHistoryEntry[];
  historyPagination?: PaginationMeta;
}

export interface AdminUpdateSubscriptionPayload {
  plan: PlanTierId;
  is_complimentary?: boolean;
  period_start?: string | null;
  period_end?: string | null;
  subscription_status?: SubscriptionStatusValue;
  reset_usage?: boolean;
  reason: string;
}

export const getLLMKeys = async (): Promise<ApiResponse<LLMKeysData>> => {
  const response = await api.get<ApiResponse<LLMKeysData>>('/Admin/LLMKeys');
  return response.data;
};

export const updateLLMKeys = async (data: LLMKeysData): Promise<ApiResponse<unknown>> => {
  const response = await api.patch<ApiResponse<unknown>>('/Admin/LLMKeys/Update', data);
  return response.data;
};

export const getAdminClientSubscription = async (
  companyId: string,
  params?: { historyPage?: number; historyLimit?: number },
): Promise<ApiResponse<AdminClientSubscriptionDetail>> => {
  const response = await api.get<ApiResponse<AdminClientSubscriptionDetail>>(
    `/Company/Admin/${companyId}/Subscription`,
    { params },
  );
  return response.data;
};

export const getAdminClientsPaginated = async (
  params: AdminCompaniesQueryParams,
  signal?: AbortSignal,
): Promise<AdminCompaniesPaginatedResponse> => {
  const response = await api.get<AdminCompaniesPaginatedResponse>('/Company/Admin/All', {
    params: {
      page: params.page ?? 1,
      limit: params.limit ?? 10,
      ...(params.search?.trim() ? { search: params.search.trim() } : {}),
      ...(params.status && params.status !== 'all' ? { status: params.status } : {}),
      ...(params.plan && params.plan !== 'all' ? { plan: params.plan } : {}),
      ...(params.paidOnly ? { paidOnly: 'true' } : {}),
      ...(params.sortBy ? { sortBy: params.sortBy } : {}),
      ...(params.sortOrder ? { sortOrder: params.sortOrder } : {}),
    },
    signal,
  });
  return response.data;
};

export const getAdminRevenueSummary = async (
  signal?: AbortSignal,
): Promise<ApiResponse<AdminRevenueSummaryData>> => {
  const response = await api.get<ApiResponse<AdminRevenueSummaryData>>(
    '/Company/Admin/RevenueSummary',
    { signal },
  );
  return response.data;
};

export const getAdminActivityFeed = async (
  params: {
    page?: number;
    limit?: number;
    type?: string;
    search?: string;
    sortOrder?: 'ASC' | 'DESC';
  },
  signal?: AbortSignal,
): Promise<AdminActivityResponse> => {
  const response = await api.get<AdminActivityResponse>('/Company/Admin/Activity', {
    params: {
      page: params.page ?? 1,
      limit: params.limit ?? 10,
      ...(params.type && params.type !== 'all' ? { type: params.type } : {}),
      ...(params.search?.trim() ? { search: params.search.trim() } : {}),
      ...(params.sortOrder ? { sortOrder: params.sortOrder } : {}),
    },
    signal,
  });
  return response.data;
};

export const updateAdminClientSubscription = async (
  companyId: string,
  data: AdminUpdateSubscriptionPayload,
): Promise<ApiResponse<AdminClientSubscriptionDetail>> => {
  const response = await api.patch<ApiResponse<AdminClientSubscriptionDetail>>(
    `/Company/Admin/${companyId}/Subscription`,
    data,
  );
  return response.data;
};
