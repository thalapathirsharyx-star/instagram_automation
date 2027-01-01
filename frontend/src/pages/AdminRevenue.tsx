import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  CreditCard,
  Download,
  IndianRupee,
  Loader2,
  PieChart,
  Search,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  getAdminClientsPaginated,
  getAdminRevenueSummary,
  type AdminRevenueSummaryData,
  type CompanyAdminData,
} from '../api/admin.api';
import api, { isRequestCanceled } from '../lib/axios';
import { Pagination } from '../components/Pagination';
import { RetryNotice } from '../components/RetryNotice';
import { CardGridSkeleton, RevenuePageSkeleton } from '../components/Skeleton';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useToast } from '../context/ToastContext';
import type { PaginationMeta } from '../models/crm.models';

const PLAN_PRICES: Record<string, number> = {
  Free: 0,
  Essential: 0,
  Pro: 2499,
  Business: 5999,
  Advanced: 0,
};

const DEFAULT_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 9,
  total: 0,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
};

const AdminRevenue: React.FC = () => {
  const { toast } = useToast();
  const [summary, setSummary] = useState<AdminRevenueSummaryData | null>(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState(true);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  const [subscribers, setSubscribers] = useState<CompanyAdminData[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>(DEFAULT_PAGINATION);
  const [isLoadingSubs, setIsLoadingSubs] = useState(true);
  const [subsError, setSubsError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebouncedValue(searchTerm, 300);
  const [planFilter, setPlanFilter] = useState<string>('paid');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(9);
  const [isExporting, setIsExporting] = useState(false);

  const fetchSummary = useCallback(async (signal?: AbortSignal) => {
    try {
      setIsLoadingSummary(true);
      setSummaryError(null);
      const res = await getAdminRevenueSummary(signal);
      if (res?.Data) {
        setSummary(res.Data);
      } else {
        setSummaryError('Unable to load revenue summary.');
      }
    } catch (err) {
      if (!isRequestCanceled(err)) {
        console.error('Failed to fetch revenue summary:', err);
        setSummaryError('Unable to load platform revenue metrics. Check your connection and retry.');
      }
    } finally {
      if (!signal?.aborted) {
        setIsLoadingSummary(false);
      }
    }
  }, []);

  const fetchSubscribers = useCallback(
    async (signal?: AbortSignal) => {
      try {
        setIsLoadingSubs(true);
        setSubsError(null);
        const res = await getAdminClientsPaginated(
          {
            page,
            limit,
            paidOnly: planFilter === 'paid',
            plan: planFilter,
            search: debouncedSearch,
            sortBy: 'created_on',
            sortOrder: 'DESC',
          },
          signal,
        );
        setSubscribers(res?.Data || []);
        setPagination(res?.Pagination ?? DEFAULT_PAGINATION);
      } catch (err) {
        if (!isRequestCanceled(err)) {
          console.error('Failed to fetch paid subscribers:', err);
          setSubsError('Could not load active subscriptions.');
        }
      } finally {
        if (!signal?.aborted) {
          setIsLoadingSubs(false);
        }
      }
    },
    [page, limit, planFilter, debouncedSearch],
  );

  useEffect(() => {
    const controller = new AbortController();
    void fetchSummary(controller.signal);
    return () => controller.abort();
  }, [fetchSummary]);

  useEffect(() => {
    const controller = new AbortController();
    void fetchSubscribers(controller.signal);
    return () => controller.abort();
  }, [fetchSubscribers]);

  const exportCsv = async () => {
    try {
      setIsExporting(true);
      const res = await api.get<CompanyAdminData[]>('/Company/Admin/All');
      const allClients = Array.isArray(res.data) ? res.data : [];
      const escape = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const rows = [
        ['Company', 'Email', 'Plan', 'Complimentary', 'Monthly billed (INR)'],
        ...allClients.map((c) => {
          const plan = c.plan || 'Free';
          const billed = c.is_complimentary ? 0 : (PLAN_PRICES[plan] || 0);
          return [c.name, c.email, plan, c.is_complimentary ? 'Yes' : 'No', billed];
        }),
      ];
      const blob = new Blob([rows.map((r) => r.map(escape).join(',')).join('\n')], {
        type: 'text/csv;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `flazly-revenue-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error('Export failed', 'Could not export revenue report.');
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoadingSummary && !summary && !summaryError) {
    return <RevenuePageSkeleton />;
  }

  if (summaryError && !summary) {
    return (
      <div className="page">
        <div className="page-head">
          <div>
            <h1 className="page-title">Revenue</h1>
            <p className="page-sub">Track your platform&apos;s financial health, subscription distribution, and MRR growth.</p>
          </div>
        </div>
        <RetryNotice
          title="Could not load revenue overview"
          message={summaryError}
          onRetry={() => {
            void fetchSummary();
            void fetchSubscribers();
          }}
        />
      </div>
    );
  }

  const mrr = summary?.mrr ?? 0;
  const arr = summary?.arr ?? 0;
  const paidClients = summary?.paidClients ?? 0;
  const totalAccounts = summary?.totalAccounts ?? 0;
  const conversionRate = summary?.conversionRate ?? 0;
  const planDistribution = summary?.planDistribution ?? [];

  const kpis = [
    { title: 'Monthly recurring revenue', value: `₹${mrr.toLocaleString()}`, icon: IndianRupee, trend: `${paidClients} paid` },
    { title: 'Annual run rate', value: `₹${arr.toLocaleString()}`, icon: TrendingUp, trend: 'Projected' },
    { title: 'Paid / active tiers', value: paidClients, icon: CreditCard, trend: `${conversionRate}% conv.` },
    { title: 'Total accounts', value: totalAccounts, icon: Users, trend: `${summary?.complimentaryClients ?? 0} comp.` },
  ];

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Revenue</h1>
          <p className="page-sub">Track your platform&apos;s financial health, subscription distribution, and MRR growth.</p>
        </div>
        <button
          type="button"
          onClick={() => void exportCsv()}
          disabled={totalAccounts === 0 || isExporting}
          className="btn"
        >
          {isExporting ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
          {isExporting ? 'Exporting…' : 'Export CSV'}
        </button>
      </div>

      <div className="stack">
        <div className="metric-grid">
          {kpis.map((card, i) => (
            <div key={card.title} className={`metric ${['tone-mint', 'tone-blue', 'tone-lavender', 'tone-peach'][i]}`}>
              <div className="metric-head">
                <span className="icon-tile is-sm"><card.icon size={16} /></span>
                <span className="metric-trend">{card.trend} <ArrowUpRight size={13} /></span>
              </div>
              <span className="metric-label">{card.title}</span>
              <span className="metric-figure">{card.value}</span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="surface overflow-hidden">
            <div className="surface-head">
              <h2><span className="icon-tile is-sm"><PieChart size={16} /></span>Plan distribution</h2>
            </div>
            <div className="surface-body space-y-5">
              {planDistribution.length === 0 && <p className="text-[14px] text-ink-soft">No accounts yet.</p>}
              {planDistribution.map((entry) => {
                const percentage = totalAccounts > 0 ? Math.round((entry.count / totalAccounts) * 100) : 0;
                return (
                  <div key={entry.plan}>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <span className="text-[14px] font-medium text-ink">
                        {entry.plan}
                        {entry.complimentaryCount > 0 && (
                          <span className="ml-2 text-[12px] text-ink-soft">
                            ({entry.complimentaryCount} complimentary)
                          </span>
                        )}
                      </span>
                      <span className="text-[13px] tabular-nums text-ink-soft">
                        {entry.count} {entry.count === 1 ? 'account' : 'accounts'} · {percentage}%
                      </span>
                    </div>
                    <div
                      className="meter"
                      role="progressbar"
                      aria-label={`${entry.plan} share`}
                      aria-valuenow={percentage}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <span style={{ width: `${percentage}%` }} className={entry.plan === 'Free' ? '!bg-ink-faint' : ''} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="surface flex flex-col overflow-hidden">
            <div className="surface-head">
              <h2><span className="icon-tile is-sm is-go"><IndianRupee size={16} /></span>Revenue by plan</h2>
            </div>
            <ul className="flex-grow divide-y divide-hairline">
              {planDistribution.map((entry) => {
                const billableCount = Math.max(0, entry.count - entry.complimentaryCount);
                return (
                  <li key={entry.plan} className="flex items-center justify-between gap-4 px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="icon-tile is-neutral"><CreditCard size={17} /></span>
                      <div>
                        <p className="text-[14px] font-medium text-ink">{entry.plan} plan</p>
                        <p className="text-[13px] tabular-nums text-ink-soft">
                          {billableCount} billed {billableCount === 1 ? 'tenant' : 'tenants'} × ₹{entry.monthlyPriceInr.toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <p className="text-right text-[15px] font-semibold tabular-nums text-ink">
                      ₹{entry.monthlyRevenueInr.toLocaleString()}<span className="text-[13px] font-normal text-ink-soft"> /mo</span>
                    </p>
                  </li>
                );
              })}
            </ul>
            <div className="surface-foot">
              <span className="text-[14px] font-medium text-ink">Total MRR (excludes complimentary grants)</span>
              <span className="text-[20px] font-bold tabular-nums text-signal-go">₹{mrr.toLocaleString()}</span>
            </div>
          </section>
        </div>

        <section className="surface overflow-hidden">
          <div className="surface-head flex-wrap gap-3">
            <h2>
              <span className="icon-tile is-sm"><Users size={16} /></span>
              Active non-free subscriptions
              {!isLoadingSubs && <span className="chip chip-orange tabular-nums">{pagination.total}</span>}
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <div className="field-icon w-full sm:w-56">
                <Search size={14} />
                <input
                  type="search"
                  placeholder="Search subscriber"
                  aria-label="Search paid subscribers"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setPage(1);
                  }}
                  className="field"
                />
              </div>

              <select
                aria-label="Filter subscribers by plan"
                value={planFilter}
                onChange={(e) => {
                  setPlanFilter(e.target.value);
                  setPage(1);
                }}
                className="field w-auto min-w-[130px]"
              >
                <option value="paid">All paid tiers</option>
                <option value="Essential">Essential</option>
                <option value="Pro">Pro</option>
                <option value="Business">Business</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          {subsError ? (
            <div className="p-5">
              <RetryNotice message={subsError} isRetrying={isLoadingSubs} onRetry={() => void fetchSubscribers()} />
            </div>
          ) : isLoadingSubs ? (
            <div className="p-5">
              <CardGridSkeleton cards={Math.min(limit, 6)} />
            </div>
          ) : subscribers.length === 0 ? (
            <div className="empty py-12">
              <span className="empty-mark"><Activity /></span>
              <p className="empty-title">No matching subscribers</p>
              <p className="empty-body">
                {debouncedSearch || planFilter !== 'paid'
                  ? 'Clear your search or select another plan tier.'
                  : 'MRR starts tracking once a workspace upgrades from Free.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 p-5 md:grid-cols-2 lg:grid-cols-3">
              {subscribers.map((client, idx) => {
                const sNo = (pagination.page - 1) * pagination.limit + idx + 1;
                return (
                  <div key={client.id} className="inset-panel flex items-center gap-3 p-3.5">
                    <span className="text-[12px] font-semibold tabular-nums text-ink-faint">#{sNo}</span>
                    <span className="avatar-initial">{client.name?.charAt(0)?.toUpperCase() || '?'}</span>
                    <div className="min-w-0 flex-grow">
                      <p className="truncate text-[14px] font-medium text-ink">{client.name}</p>
                      <p className="truncate text-[13px] text-ink-soft">{client.email}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span className="chip chip-orange">{client.plan}</span>
                      {client.is_complimentary && <span className="chip chip-warn py-0 text-[10px]">Comp</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <Pagination
            page={pagination.page}
            limit={pagination.limit}
            total={pagination.total}
            totalPages={pagination.totalPages}
            pageSizeOptions={[9, 18, 36]}
            disabled={isLoadingSubs}
            itemLabel="subscribers"
            onPageChange={setPage}
            onLimitChange={(nextLimit) => {
              setLimit(nextLimit);
              setPage(1);
            }}
          />
        </section>
      </div>
    </div>
  );
};

export default AdminRevenue;
