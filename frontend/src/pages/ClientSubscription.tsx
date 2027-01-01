import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Calendar,
  Check,
  Clock,
  Gift,
  History,
  Loader2,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import {
  getAdminClientSubscription,
  updateAdminClientSubscription,
  type AdminClientSubscriptionDetail,
  type SubscriptionChangeSource,
  type SubscriptionStatusValue,
} from '../api/admin.api';
import { Skeleton } from '../components/Skeleton';
import { Pagination } from '../components/Pagination';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getPlanMeta, PLAN_ORDER, type PlanTierId } from '../lib/planLimits';

type PageTab = 'manage' | 'history';

interface LocationState {
  clientName?: string;
}

const SOURCE_META: Record<SubscriptionChangeSource, { label: string; chipClass: string }> = {
  admin_complimentary: { label: 'Complimentary', chipClass: 'chip chip-warn' },
  admin_manual: { label: 'Admin manual', chipClass: 'chip chip-accent' },
  razorpay: { label: 'Razorpay', chipClass: 'chip chip-go' },
  client_downgrade: { label: 'Client cancel', chipClass: 'chip' },
  cron_expired: { label: 'Auto-expired', chipClass: 'chip chip-stop' },
};

const QUICK_REASONS = [
  'Partner / trial upgrade',
  'Complimentary VIP access',
  'Offline payment verified',
  'Plan downgrade / billing adjustment',
] as const;

function getApiErrorMessage(err: unknown, fallback: string): string {
  const data = (
    err as {
      response?: {
        data?: {
          Message?: string | string[];
          message?: string | string[];
        };
      };
    }
  )?.response?.data;
  const raw = data?.Message ?? data?.message;
  if (Array.isArray(raw)) return raw.join(', ');
  if (typeof raw === 'string' && raw.trim()) return raw.trim();
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

function toDateInputValue(value?: string | null): string {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getTodayInputValue(): string {
  return toDateInputValue(new Date().toISOString());
}

function addDaysToDateInput(baseDateStr: string, days: number): string {
  const base = baseDateStr ? new Date(`${baseDateStr}T12:00:00.000Z`) : new Date();
  if (Number.isNaN(base.getTime())) return '';
  base.setUTCDate(base.getUTCDate() + days);
  return base.toISOString().slice(0, 10);
}

function formatDateDisplay(value?: string | null, fallback = '—'): string {
  if (!value) return fallback;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return fallback;
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function normalizeStatusForSelect(rawStatus?: string | null): SubscriptionStatusValue {
  if (rawStatus === 'expired' || rawStatus === 'cancelled') return rawStatus;
  return 'active';
}

function getStatusBadge(status?: string | null, plan?: string | null) {
  if (status === 'expired') return { label: 'Expired', className: 'chip chip-stop' };
  if (status === 'cancelled') return { label: 'Cancelled', className: 'chip chip-warn' };
  if (!plan || plan === 'Free') return { label: 'Free tier', className: 'chip' };
  return { label: 'Active', className: 'chip chip-go' };
}

const ClientSubscription: React.FC = () => {
  const { companyId } = useParams<{ companyId: string }>();
  const location = useLocation();
  const routeState = (location.state as LocationState | null) || null;
  const { user } = useAuth();
  const { toast } = useToast();

  // Mirror backend AdminSubRoleGuard fallback: SUPER_ADMIN without Support/Security is Owner.
  const canEdit =
    user?.roleCode === 'SUPER_ADMIN' &&
    user?.superAdminSubRole !== 'Support' &&
    user?.superAdminSubRole !== 'Security';

  const [activeTab, setActiveTab] = useState<PageTab>('manage');
  const [historyPage, setHistoryPage] = useState(1);
  const [historyLimit, setHistoryLimit] = useState(10);
  const [detail, setDetail] = useState<AdminClientSubscriptionDetail | null>(null);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedPlan, setSelectedPlan] = useState<PlanTierId>('Free');
  const [subscriptionStatus, setSubscriptionStatus] = useState<SubscriptionStatusValue>('active');
  const [isComplimentary, setIsComplimentary] = useState(false);
  const [periodStart, setPeriodStart] = useState<string>('');
  const [periodEnd, setPeriodEnd] = useState<string>('');
  const [resetUsage, setResetUsage] = useState(false);
  const [reason, setReason] = useState('');
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const endDateRef = useRef<HTMLInputElement>(null);
  const reasonRef = useRef<HTMLTextAreaElement>(null);

  const hydrateFormFromDetail = useCallback((nextDetail: AdminClientSubscriptionDetail) => {
    const planMeta = getPlanMeta(nextDetail.company.plan);
    const subStatus = normalizeStatusForSelect(nextDetail.subscription?.subscription_status);
    const startVal = toDateInputValue(nextDetail.subscription?.current_period_start) || getTodayInputValue();
    const endVal = toDateInputValue(
      nextDetail.subscription?.current_period_end ?? nextDetail.company.plan_expires_at,
    );

    setSelectedPlan(planMeta.id);
    setSubscriptionStatus(subStatus);
    setIsComplimentary(Boolean(nextDetail.is_complimentary));
    setPeriodStart(startVal);
    setPeriodEnd(planMeta.id === 'Free' ? '' : endVal);
    setResetUsage(false);
    setReason('');
    setSubmitAttempted(false);
    setSubmitError(null);
  }, []);

  const fetchSubscriptionDetail = useCallback(async () => {
    if (!companyId) {
      setLoadError('Missing client workspace identifier.');
      setLoadState('error');
      return;
    }
    try {
      setLoadState('loading');
      setLoadError(null);
      const res = await getAdminClientSubscription(companyId, {
        historyPage,
        historyLimit,
      });
      if (res.Type === 'S' && res.Data) {
        setDetail(res.Data);
        hydrateFormFromDetail(res.Data);
        setLoadState('ready');
      } else {
        setLoadError(res.Message || 'Unable to load subscription details.');
        setLoadState('error');
      }
    } catch (err: unknown) {
      setLoadError(getApiErrorMessage(err, 'Unable to load subscription details.'));
      setLoadState('error');
    }
  }, [companyId, historyPage, historyLimit, hydrateFormFromDetail]);

  useEffect(() => {
    setHistoryPage(1);
  }, [companyId]);

  useEffect(() => {
    void fetchSubscriptionDetail();
  }, [fetchSubscriptionDetail]);

  const effectiveWorkspaceTier: PlanTierId =
    subscriptionStatus !== 'active' ? 'Free' : selectedPlan;
  const requiresEndDate = effectiveWorkspaceTier !== 'Free' && !isComplimentary;

  const dateValidationError = useMemo(() => {
    if (!periodStart && periodEnd) {
      return 'Start date is required when an expiry date is set.';
    }
    if (requiresEndDate && !periodEnd) {
      return 'Expiry date is required unless assigning a complimentary subscription.';
    }
    if (effectiveWorkspaceTier !== 'Free' && periodStart && periodEnd && periodEnd <= periodStart) {
      return 'Expiry date must be later than the start date.';
    }
    return null;
  }, [effectiveWorkspaceTier, periodEnd, periodStart, requiresEndDate]);

  const reasonError = useMemo(() => {
    if (!submitAttempted) return null;
    const trimmed = reason.trim();
    if (!trimmed) return 'Please provide a reason for this subscription change.';
    if (trimmed.length > 1000) return 'Reason must be 1000 characters or fewer.';
    return null;
  }, [reason, submitAttempted]);

  const handlePlanSelect = (tier: PlanTierId) => {
    if (!canEdit || isSaving) return;
    setSelectedPlan(tier);
    setSubmitError(null);
    if (tier === 'Free') {
      setIsComplimentary(false);
      setSubscriptionStatus('active');
      setPeriodEnd('');
      return;
    }

    if (subscriptionStatus !== 'active') {
      setSubscriptionStatus('active');
    }
    const baseStart = periodStart || getTodayInputValue();
    if (!periodStart) {
      setPeriodStart(baseStart);
    }
    if (!isComplimentary && (!periodEnd || periodEnd <= baseStart)) {
      setPeriodEnd(addDaysToDateInput(baseStart, 30));
    }
  };

  const handleToggleComplimentary = (checked: boolean) => {
    if (!canEdit || isSaving) return;
    setIsComplimentary(checked);
    setSubmitError(null);
    if (!checked && selectedPlan !== 'Free' && subscriptionStatus === 'active') {
      const baseStart = periodStart || getTodayInputValue();
      if (!periodStart) setPeriodStart(baseStart);
      if (!periodEnd || periodEnd <= baseStart) {
        setPeriodEnd(addDaysToDateInput(baseStart, 30));
      }
    }
  };

  const handleStatusChange = (nextStatus: SubscriptionStatusValue) => {
    if (!canEdit || isSaving) return;
    setSubscriptionStatus(nextStatus);
    setSubmitError(null);
    if (nextStatus !== 'active') {
      setIsComplimentary(false);
    } else if (selectedPlan !== 'Free' && !isComplimentary) {
      const baseStart = periodStart || getTodayInputValue();
      if (!periodStart) setPeriodStart(baseStart);
      if (!periodEnd || periodEnd <= baseStart) {
        setPeriodEnd(addDaysToDateInput(baseStart, 30));
      }
    }
  };

  const handleApplyQuickDuration = (days: number | null) => {
    if (!canEdit || isSaving) return;
    setSubmitError(null);
    if (days === null) {
      setPeriodEnd('');
      return;
    }
    const baseStart = periodStart || getTodayInputValue();
    if (!periodStart) setPeriodStart(baseStart);
    setPeriodEnd(addDaysToDateInput(baseStart, days));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyId || !canEdit || isSaving) return;

    setSubmitAttempted(true);
    setSubmitError(null);

    if (dateValidationError) {
      setSubmitError(dateValidationError);
      toast.error('Invalid billing dates', dateValidationError);
      endDateRef.current?.focus();
      endDateRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const trimmedReason = reason.trim();
    if (!trimmedReason || trimmedReason.length > 1000) {
      const msg = !trimmedReason
        ? 'Please enter a reason for this subscription change before saving.'
        : 'Reason must be 1000 characters or fewer.';
      setSubmitError(msg);
      toast.error('Reason required', msg);
      reasonRef.current?.focus();
      reasonRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const startPayload = periodStart ? `${periodStart}T12:00:00.000Z` : undefined;
    const endPayload =
      effectiveWorkspaceTier === 'Free'
        ? null
        : periodEnd
          ? `${periodEnd}T12:00:00.000Z`
          : null;

    try {
      setIsSaving(true);
      const res = await updateAdminClientSubscription(companyId, {
        plan: selectedPlan,
        subscription_status: subscriptionStatus,
        is_complimentary: effectiveWorkspaceTier === 'Free' ? false : isComplimentary,
        period_start: startPayload,
        period_end: endPayload,
        reset_usage: resetUsage,
        reason: trimmedReason,
      });

      if (res.Type === 'S' && res.Data) {
        setDetail(res.Data);
        hydrateFormFromDetail(res.Data);
        toast.success(
          'Subscription updated',
          `${res.Data.company.name} is now on ${res.Data.company.plan}.`,
        );
      } else {
        const msg = res.Message || 'Failed to update subscription.';
        setSubmitError(msg);
        toast.error('Could not update plan', msg);
      }
    } catch (err: unknown) {
      const msg = getApiErrorMessage(err, 'Failed to update subscription.');
      setSubmitError(msg);
      toast.error('Could not update plan', msg);
    } finally {
      setIsSaving(false);
    }
  };

  const currentCompany = detail?.company;
  const currentPlanMeta = getPlanMeta(currentCompany?.plan);
  const currentStatusBadge = getStatusBadge(
    detail?.subscription?.subscription_status,
    currentCompany?.plan,
  );
  const previewMeta = getPlanMeta(effectiveWorkspaceTier);
  const previewLimits = detail?.plan_limits_map?.[effectiveWorkspaceTier] ?? previewMeta.limits;
  const currentUsage = currentCompany?.monthly_ai_usage ?? 0;
  const usagePct = detail
    ? Math.min(100, Math.round((currentUsage / Math.max(detail.limits.aiMessagesLimit, 1)) * 100))
    : 0;

  return (
    <div className="page">
      <Link to="/admin/clients" className="page-back">
        <ArrowLeft size={16} /> Back to Clients
      </Link>

      <div className="page-head">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="page-title truncate">
              {currentCompany?.name || routeState?.clientName || 'Client subscription'}
            </h1>
            {detail && (
              <>
                <span className={currentPlanMeta.id !== 'Free' ? 'chip chip-accent' : 'chip'}>
                  {currentPlanMeta.name}
                </span>
                {detail.is_complimentary && (
                  <span className="chip chip-warn">
                    <Gift size={12} /> Complimentary
                  </span>
                )}
                <span className={currentStatusBadge.className}>{currentStatusBadge.label}</span>
              </>
            )}
          </div>
          <p className="page-sub">
            {currentCompany
              ? `${currentCompany.email}${currentCompany.country?.name ? ` · ${currentCompany.country.name}` : ''}`
              : 'Configure tier access, complimentary grants, billing dates, and audit history.'}
          </p>
        </div>

        {detail && (
          <div className="page-actions">
            <button
              type="button"
              onClick={() => void fetchSubscriptionDetail()}
              disabled={loadState === 'loading' || isSaving}
              className="btn btn-sm"
            >
              <RefreshCw size={14} /> Refresh
            </button>
          </div>
        )}
      </div>

      {loadState === 'loading' && (
        <div role="status" className="space-y-6">
          <span className="sr-only">Loading client subscription details</span>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3" aria-hidden="true">
            <div className="surface p-4 space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-5 w-32" />
            </div>
            <div className="surface p-4 space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-5 w-40" />
            </div>
            <div className="surface p-4 space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-5 w-36" />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12" aria-hidden="true">
            <div className="surface space-y-4 p-6 lg:col-span-8">
              <Skeleton className="h-5 w-44" />
              <Skeleton className="h-14 w-full rounded-xl" />
              <Skeleton className="h-14 w-full rounded-xl" />
              <Skeleton className="h-24 w-full rounded-xl" />
            </div>
            <div className="surface space-y-3 p-5 lg:col-span-4">
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-40 w-full rounded-xl" />
            </div>
          </div>
        </div>
      )}

      {loadState === 'error' && (
        <div className="surface max-w-2xl p-6">
          <div className="notice notice-stop" role="alert">
            <div className="flex items-start gap-3">
              <AlertCircle size={18} className="mt-0.5 shrink-0 text-signal-stop" />
              <div>
                <p className="notice-title">Could not load workspace subscription</p>
                <p className="notice-body">{loadError}</p>
              </div>
            </div>
            <button type="button" onClick={() => void fetchSubscriptionDetail()} className="btn btn-sm">
              <RefreshCw size={14} /> Retry
            </button>
          </div>
        </div>
      )}

      {loadState === 'ready' && detail && (
        <div className="space-y-6">
          {!canEdit && (
            <div className="notice notice-info">
              <div className="flex items-start gap-2.5">
                <ShieldCheck size={17} className="mt-0.5 shrink-0 text-viridian" />
                <div>
                  <p className="notice-title">Read-only Support view</p>
                  <p className="notice-body">
                    Only Owner Super Admins can change subscription plans, assign complimentary access, or adjust billing dates.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Workspace Snapshot */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <section className="surface p-4">
              <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-ink-soft">
                <span>Current tier</span>
                <Building2 size={14} className="text-ink-faint" />
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <span className="text-[18px] font-semibold text-ink">{currentPlanMeta.name}</span>
                {detail.is_complimentary && (
                  <span className="chip chip-warn py-0 text-[11px]">Complimentary</span>
                )}
                <span className={`${currentStatusBadge.className} py-0 text-[11px]`}>
                  {currentStatusBadge.label}
                </span>
              </div>
              <p className="mt-1 text-[12px] text-ink-soft">{currentPlanMeta.summary}</p>
            </section>

            <section className="surface p-4">
              <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-ink-soft">
                <span>Active billing period</span>
                <Calendar size={14} className="text-ink-faint" />
              </div>
              <div className="mt-1.5 text-[15px] font-semibold text-ink">
                {detail.subscription?.current_period_start
                  ? `${formatDateDisplay(detail.subscription.current_period_start)} → ${
                      detail.company.plan === 'Free'
                        ? '—'
                        : formatDateDisplay(
                            detail.subscription.current_period_end ?? detail.company.plan_expires_at,
                            'No expiry',
                          )
                    }`
                  : currentCompany?.plan === 'Free'
                    ? 'Free evaluation'
                    : formatDateDisplay(currentCompany?.plan_expires_at, 'No expiry')}
              </div>
              <p className="mt-1 text-[12px] text-ink-soft">
                {detail.subscription?.payment_provider_subscription_id
                  ? `Reference: ${detail.subscription.payment_provider_subscription_id}`
                  : detail.is_complimentary
                    ? 'Admin complimentary grant'
                    : 'Manual / system managed'}
              </p>
            </section>

            <section className="surface p-4">
              <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-ink-soft">
                <span>Monthly AI usage</span>
                <span className="tabular-nums font-semibold text-ink">{usagePct}%</span>
              </div>
              <div className="mt-1.5 text-[16px] font-semibold tabular-nums text-ink">
                {currentUsage.toLocaleString()} / {detail.limits.aiMessagesLimit.toLocaleString()}{' '}
                <span className="text-[13px] font-normal text-ink-soft">replies</span>
              </div>
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-porcelain-deep">
                <div
                  className="h-full rounded-full bg-viridian transition-all duration-300"
                  style={{ width: `${usagePct}%` }}
                />
              </div>
            </section>
          </div>

          <div className="tabs" role="tablist" aria-label="Client subscription sections">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'manage'}
              onClick={() => setActiveTab('manage')}
            >
              <SlidersHorizontal size={14} /> Plan & billing
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'history'}
              onClick={() => setActiveTab('history')}
            >
              <History size={14} /> Change history
              <span className="chip ml-0.5 py-0 text-[11px]">
                {detail.historyPagination?.total ?? detail.history.length}
              </span>
            </button>
          </div>

          {activeTab === 'manage' ? (
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
              <section className="surface overflow-hidden lg:col-span-8" aria-labelledby="plan-config-title">
                <form onSubmit={handleSubmit} noValidate>
                  <div className="surface-head">
                    <div>
                      <h2 id="plan-config-title">Plan & period configuration</h2>
                      <p>Choose a tier, set dates or complimentary access, and record an audit reason.</p>
                    </div>
                  </div>

                  <div className="surface-body space-y-5">
                    {submitError && (
                      <div className="notice notice-stop" role="alert">
                        <div className="flex items-start gap-2.5">
                          <AlertCircle size={17} className="mt-0.5 shrink-0 text-signal-stop" />
                          <div>
                            <p className="notice-title">Could not update subscription</p>
                            <p className="notice-body">{submitError}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    <div>
                      <span className="field-label">Target plan</span>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {(detail.available_plans.length ? detail.available_plans : PLAN_ORDER).map((tierId) => {
                          const meta = getPlanMeta(tierId);
                          const isSelected = selectedPlan === meta.id;
                          const tierLimits = detail.plan_limits_map?.[meta.id] ?? meta.limits;
                          return (
                            <button
                              key={meta.id}
                              type="button"
                              aria-pressed={isSelected}
                              disabled={!canEdit || isSaving}
                              onClick={() => handlePlanSelect(meta.id)}
                              className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                                isSelected
                                  ? 'border-viridian bg-viridian-tint/70 shadow-sm'
                                  : 'border-hairline bg-porcelain hover:border-ink-faint'
                              } ${!canEdit ? 'cursor-not-allowed opacity-75' : 'cursor-pointer'}`}
                            >
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-[14px] font-semibold text-ink">{meta.name}</span>
                                  {detail.company.plan === meta.id && (
                                    <span className="chip py-0 text-[11px]">Current</span>
                                  )}
                                  {isSelected && detail.company.plan !== meta.id && (
                                    <span className="chip chip-accent py-0 text-[11px]">Selected</span>
                                  )}
                                </div>
                                <p className="mt-1 text-[12px] text-ink-soft">
                                  {tierLimits.aiMessagesLimit.toLocaleString()} AI replies ·{' '}
                                  {tierLimits.teamUsersLimit} {tierLimits.teamUsersLimit === 1 ? 'seat' : 'seats'} ·{' '}
                                  {tierLimits.instagramAccountsLimit >= 999
                                    ? 'Unlimited IG'
                                    : `${tierLimits.instagramAccountsLimit} IG`}
                                </p>
                              </div>
                              <div className="shrink-0 text-right">
                                <div className="text-[13px] font-semibold text-ink">{meta.priceLabel}</div>
                                <div className="text-[11px] text-ink-soft">{meta.priceNote}</div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="sub-status" className="field-label">
                          Subscription status
                        </label>
                        <select
                          id="sub-status"
                          value={subscriptionStatus}
                          onChange={(e) => handleStatusChange(e.target.value as SubscriptionStatusValue)}
                          disabled={!canEdit || isSaving}
                          className="field"
                        >
                          <option value="active">Active</option>
                          <option value="cancelled">Cancelled</option>
                          <option value="expired">Expired</option>
                        </select>
                        {subscriptionStatus !== 'active' && (
                          <p className="field-hint">
                            Cancelled or expired statuses revert the workspace tier to Free immediately.
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col justify-end">
                        <label
                          className={`flex items-start gap-2.5 rounded-xl border border-hairline bg-porcelain px-3.5 py-2.5 ${
                            !canEdit || effectiveWorkspaceTier === 'Free'
                              ? 'cursor-not-allowed opacity-60'
                              : 'cursor-pointer hover:border-ink-faint'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={effectiveWorkspaceTier !== 'Free' && isComplimentary}
                            disabled={!canEdit || isSaving || effectiveWorkspaceTier === 'Free'}
                            onChange={(e) => handleToggleComplimentary(e.target.checked)}
                            className="mt-0.5 h-4 w-4 accent-[var(--viridian)]"
                          />
                          <span className="text-[13px] leading-snug">
                            <span className="block font-medium text-ink">Complimentary grant</span>
                            <span className="text-[12px] text-ink-soft">
                              {effectiveWorkspaceTier === 'Free'
                                ? 'Select a paid tier to enable complimentary access'
                                : 'Exempt from Razorpay & allows no expiry'}
                            </span>
                          </span>
                        </label>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="sub-start-date" className="field-label">
                          Start date
                        </label>
                        <input
                          id="sub-start-date"
                          type="date"
                          value={periodStart}
                          disabled={!canEdit || isSaving}
                          onChange={(e) => {
                            setPeriodStart(e.target.value);
                            setSubmitError(null);
                          }}
                          className="field"
                        />
                      </div>

                      <div>
                        <label htmlFor="sub-end-date" className="field-label">
                          Expiry date{' '}
                          {isComplimentary && effectiveWorkspaceTier !== 'Free' && (
                            <span className="font-normal text-ink-soft">(optional)</span>
                          )}
                        </label>
                        <input
                          ref={endDateRef}
                          id="sub-end-date"
                          type="date"
                          value={effectiveWorkspaceTier === 'Free' ? '' : periodEnd}
                          disabled={!canEdit || isSaving || effectiveWorkspaceTier === 'Free'}
                          onChange={(e) => {
                            setPeriodEnd(e.target.value);
                            setSubmitError(null);
                          }}
                          aria-invalid={Boolean(dateValidationError)}
                          className="field"
                        />
                      </div>
                    </div>

                    {canEdit && effectiveWorkspaceTier !== 'Free' && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[12px] text-ink-soft">Quick duration:</span>
                        <button
                          type="button"
                          onClick={() => handleApplyQuickDuration(30)}
                          className="btn btn-ghost btn-sm h-7 px-2.5 text-[12px]"
                        >
                          +30 days
                        </button>
                        <button
                          type="button"
                          onClick={() => handleApplyQuickDuration(90)}
                          className="btn btn-ghost btn-sm h-7 px-2.5 text-[12px]"
                        >
                          +90 days
                        </button>
                        <button
                          type="button"
                          onClick={() => handleApplyQuickDuration(365)}
                          className="btn btn-ghost btn-sm h-7 px-2.5 text-[12px]"
                        >
                          +1 year
                        </button>
                        {isComplimentary && (
                          <button
                            type="button"
                            onClick={() => handleApplyQuickDuration(null)}
                            className="btn btn-ghost btn-sm h-7 px-2.5 text-[12px]"
                          >
                            No expiry
                          </button>
                        )}
                      </div>
                    )}

                    {dateValidationError && <p className="field-error">{dateValidationError}</p>}

                    <label
                      className={`flex items-center gap-2.5 rounded-xl border border-hairline bg-porcelain px-3.5 py-2.5 ${
                        !canEdit ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:border-ink-faint'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={resetUsage}
                        disabled={!canEdit || isSaving}
                        onChange={(e) => setResetUsage(e.target.checked)}
                        className="h-4 w-4 accent-[var(--viridian)]"
                      />
                      <RotateCcw size={14} className="shrink-0 text-ink-soft" />
                      <span className="text-[13px] text-ink">
                        Reset monthly AI usage to 0{' '}
                        <span className="text-ink-soft">
                          (currently {currentUsage.toLocaleString()} used)
                        </span>
                      </span>
                    </label>

                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label htmlFor="sub-reason" className="field-label mb-0">
                          Reason for change {canEdit && <span className="text-signal-stop">*</span>}
                        </label>
                        <span className="text-[12px] tabular-nums text-ink-soft">
                          {reason.trim().length} / 1000
                        </span>
                      </div>

                      {canEdit && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {QUICK_REASONS.map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => {
                                setReason(preset);
                                setSubmitError(null);
                              }}
                              className="chip cursor-pointer transition-colors hover:border-viridian hover:text-ink"
                            >
                              {preset}
                            </button>
                          ))}
                        </div>
                      )}

                      <textarea
                        ref={reasonRef}
                        id="sub-reason"
                        rows={3}
                        value={reason}
                        disabled={!canEdit || isSaving}
                        onChange={(e) => {
                          setReason(e.target.value);
                          if (submitError) setSubmitError(null);
                        }}
                        maxLength={1000}
                        aria-invalid={Boolean(reasonError)}
                        placeholder="e.g., Partner trial upgrade for 90 days per founder approval"
                        className="field mt-2 min-h-[84px]"
                      />
                      {reasonError ? (
                        <p className="field-error">{reasonError}</p>
                      ) : (
                        <p className="field-hint">
                          Recorded permanently in the workspace change history log.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="surface-foot justify-between gap-3">
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => hydrateFormFromDetail(detail)}
                      className="btn btn-ghost btn-sm"
                    >
                      Reset form
                    </button>

                    <div className="flex items-center gap-2">
                      <Link to="/admin/clients" className="btn">
                        Back to Clients
                      </Link>
                      {canEdit && (
                        <button
                          type="submit"
                          disabled={isSaving}
                          className="btn btn-primary"
                        >
                          {isSaving ? (
                            <>
                              <Loader2 size={15} className="animate-spin" /> Saving changes…
                            </>
                          ) : (
                            <>
                              <Check size={15} /> Save subscription
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </form>
              </section>

              <aside className="space-y-4 lg:col-span-4">
                <section className="surface p-5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-medium uppercase tracking-wider text-ink-soft">
                        Effective entitlements
                      </div>
                      <h3 className="mt-0.5 text-[16px] font-semibold text-ink">
                        {previewMeta.name} plan
                      </h3>
                    </div>
                    {isComplimentary && effectiveWorkspaceTier !== 'Free' && (
                      <span className="chip chip-warn">Complimentary</span>
                    )}
                  </div>
                  <p className="mt-1.5 text-[12px] text-ink-soft">{previewMeta.summary}</p>

                  <dl className="mt-4 space-y-2.5 border-t border-hairline pt-3.5 text-[13px]">
                    <div className="flex items-center justify-between">
                      <dt className="text-ink-soft">AI replies / month</dt>
                      <dd className="font-semibold tabular-nums text-ink">
                        {previewLimits.aiMessagesLimit.toLocaleString()}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-ink-soft">Active contacts / month</dt>
                      <dd className="font-semibold tabular-nums text-ink">
                        {previewLimits.activeContactsLimit.toLocaleString()}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-ink-soft">Instagram accounts</dt>
                      <dd className="font-semibold text-ink">
                        {previewLimits.instagramAccountsLimit >= 999
                          ? 'Unlimited'
                          : previewLimits.instagramAccountsLimit}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-ink-soft">Team seats</dt>
                      <dd className="font-semibold tabular-nums text-ink">
                        {previewLimits.teamUsersLimit}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-ink-soft">Automations</dt>
                      <dd className="font-semibold text-ink">
                        {previewLimits.maxAutomationsLimit >= 999999
                          ? 'Unlimited'
                          : previewLimits.maxAutomationsLimit}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-4 space-y-2 border-t border-hairline pt-3.5 text-[13px]">
                    <div className="flex items-center justify-between">
                      <span className="text-ink-soft">AI Persona & Voice</span>
                      <span className={previewLimits.hasFullAi ? 'chip chip-go py-0 text-[11px]' : 'chip py-0 text-[11px]'}>
                        {previewLimits.hasFullAi ? 'Included' : 'Locked'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-ink-soft">Broadcast messaging</span>
                      <span className={previewLimits.hasBroadcasts ? 'chip chip-go py-0 text-[11px]' : 'chip py-0 text-[11px]'}>
                        {previewLimits.hasBroadcasts ? 'Included' : 'Locked'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-ink-soft">Flazly branding</span>
                      <span className={!previewLimits.hasBranding ? 'chip chip-go py-0 text-[11px]' : 'chip py-0 text-[11px]'}>
                        {previewLimits.hasBranding ? 'Shown on replies' : 'Removed'}
                      </span>
                    </div>
                  </div>
                </section>

                <div className="surface p-4 text-[12px] leading-relaxed text-ink-soft">
                  {isComplimentary && effectiveWorkspaceTier !== 'Free'
                    ? 'Assigned as complimentary access — no Razorpay invoice or paid revenue entry will be created, and Billing displays a Complimentary badge.'
                    : 'Saving updates backend quota enforcement immediately and pushes live changes to active client Billing, Sidebar, AI Persona, Broadcasts, and Team views.'}
                </div>
              </aside>
            </div>
          ) : (
            <section className="surface overflow-hidden">
              <div className="surface-head">
                <div>
                  <h2>Subscription change history</h2>
                  <p>Chronological audit log of admin assignments, Razorpay checkouts, cancellations, and expirations.</p>
                </div>
                <span className="chip tabular-nums">
                  {detail.historyPagination?.total ?? detail.history.length} entries
                </span>
              </div>

              <div className="surface-body space-y-3">
                {detail.history.length === 0 ? (
                  <div className="empty py-12">
                    <span className="empty-mark">
                      <History />
                    </span>
                    <p className="empty-title">No subscription changes recorded yet</p>
                    <p className="empty-body">
                      Manual updates, complimentary grants, Razorpay upgrades, cancellations, and expirations appear here chronologically.
                    </p>
                  </div>
                ) : (
                  detail.history.map((entry, idx) => {
                    const sourceInfo = SOURCE_META[entry.source] ?? {
                      label: entry.source,
                      chipClass: 'chip',
                    };
                    const sNo = ((detail.historyPagination?.page ?? 1) - 1) * (detail.historyPagination?.limit ?? historyLimit) + idx + 1;
                    return (
                      <div
                        key={entry.id}
                        className="rounded-xl border border-hairline bg-porcelain p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[12px] font-semibold tabular-nums text-ink-faint">#{sNo}</span>
                            <span className={sourceInfo.chipClass}>{sourceInfo.label}</span>
                            <span className="text-[14px] font-semibold text-ink">
                              {entry.previous_plan || 'None'} → {entry.new_plan}
                            </span>
                            {(entry.previous_status !== entry.new_status || entry.new_status !== 'active') && (
                              <span className="text-[12px] text-ink-soft">
                                ({entry.previous_status || 'none'} → {entry.new_status})
                              </span>
                            )}
                            {entry.usage_reset && (
                              <span className="chip chip-accent py-0 text-[11px]">Usage reset</span>
                            )}
                          </div>
                          <span className="flex items-center gap-1 text-[12px] text-ink-soft">
                            <Clock size={12} />
                            {new Date(entry.created_on).toLocaleString()}
                          </span>
                        </div>

                        {entry.reason && (
                          <p className="mt-2.5 rounded-lg border border-hairline bg-surface px-3 py-2 text-[13px] text-ink">
                            {entry.reason}
                          </p>
                        )}

                        <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-[12px] text-ink-soft">
                          <span>
                            Actor:{' '}
                            <span className="font-medium text-ink">
                              {entry.changed_by_email || 'System'}
                            </span>
                          </span>
                          {(entry.period_start || entry.period_end) && (
                            <span>
                              Period: {formatDateDisplay(entry.period_start)} →{' '}
                              {entry.new_plan === 'Free'
                                ? '—'
                                : formatDateDisplay(entry.period_end, 'No expiry')}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {detail.historyPagination && (
                <Pagination
                  page={detail.historyPagination.page}
                  limit={detail.historyPagination.limit}
                  total={detail.historyPagination.total}
                  totalPages={detail.historyPagination.totalPages}
                  disabled={isSaving}
                  itemLabel="history entries"
                  onPageChange={setHistoryPage}
                  onLimitChange={(nextLimit) => {
                    setHistoryLimit(nextLimit);
                    setHistoryPage(1);
                  }}
                />
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
};

export default ClientSubscription;
