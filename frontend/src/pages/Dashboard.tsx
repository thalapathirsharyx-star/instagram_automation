import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDashboardSummary, getInstagramSettings } from '../api/crm.api';
import {
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, PieChart, Pie, Cell
} from 'recharts';
import {
  ArrowRight,
  ArrowUpDown,
  Users,
  MessageCircle,
  UserCheck,
  BadgeCheck,
  TrendingUp,
  PieChart as PieChartIcon,
  CheckCircle2,
  Calendar,
  Zap,
  BookOpen,
  Shield,
  Search,
} from 'lucide-react';
import type { DashboardSummaryData, PaginationMeta } from '../models/crm.models';
import { isRequestCanceled } from '../lib/axios';
import { formatScore, leadStatusLabel, leadStatusColorVar } from '../lib/leadStatus';
import { LeadStatusChip, HandlerChip } from '../components/LeadStatusChip';
import { Pagination } from '../components/Pagination';
import { RetryNotice } from '../components/RetryNotice';
import { DashboardSkeleton, TableRowsSkeleton } from '../components/Skeleton';
import { useDebouncedValue } from '../hooks/useDebouncedValue';

type TimeRange = '7d' | '14d' | '30d' | '90d' | 'all';
type AttentionFilter = 'all' | 'needs_human' | 'hot' | 'new';
type AttentionSortBy = 'priority' | 'lead_score' | 'last_message_time';

const TIME_RANGES: { key: TimeRange; label: string; periodLabel: string }[] = [
  { key: '7d', label: '7 days', periodLabel: 'Last 7 days' },
  { key: '14d', label: '14 days', periodLabel: 'Last 14 days' },
  { key: '30d', label: '30 days', periodLabel: 'Last 30 days' },
  { key: '90d', label: '90 days', periodLabel: 'Last 90 days' },
  { key: 'all', label: 'All time', periodLabel: 'All time' },
];

const DEFAULT_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 8,
  total: 0,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
};

const seriesColor = (token: string, fallback: string) => {
  if (typeof window === 'undefined') return fallback;
  const scope = document.querySelector('.crm-layout') ?? document.documentElement;
  const value = getComputedStyle(scope).getPropertyValue(token).trim();
  return value || fallback;
};

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [summary, setSummary] = useState<DashboardSummaryData | null>(null);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isTableLoading, setIsTableLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(true);
  const [settingsError, setSettingsError] = useState(false);

  const [timeRange, setTimeRange] = useState<TimeRange>('7d');
  const [attentionFilter, setAttentionFilter] = useState<AttentionFilter>('all');
  const [attentionSearch, setAttentionSearch] = useState('');
  const debouncedSearch = useDebouncedValue(attentionSearch, 300);
  const [sortBy, setSortBy] = useState<AttentionSortBy>('priority');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('DESC');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(8);

  const [palette, setPalette] = useState({
    accent: '#0a0a0a',
    fill: '#fde351',
    ink: '#0a0a0a',
    hairline: '#e4dfd3',
    inkSoft: '#57564f',
    go: '#007d30',
    warn: '#9c4d00',
    stop: '#bc0d20',
    lavender: '#8a5a00',
  });

  // Check IG connection status once on mount
  useEffect(() => {
    let active = true;
    getInstagramSettings()
      .then((res) => {
        if (!active) return;
        setSettingsError(false);
        setIsConnected(Boolean(res?.Success && res.Data?.isConnected));
      })
      .catch(() => {
        if (!active) return;
        // Distinguish network failure from disconnected account so we don't show a false setup warning.
        setSettingsError(true);
      });
    return () => {
      active = false;
    };
  }, []);

  // Re-read palette on theme change
  useEffect(() => {
    const read = () => {
      const isDark = document.documentElement.classList.contains('dark');
      setPalette({
        accent: isDark ? '#fde351' : '#0a0a0a',
        fill: '#fde351',
        ink: seriesColor('--ink', isDark ? '#f5f2ea' : '#0a0a0a'),
        hairline: seriesColor('--hairline', isDark ? '#2a2922' : '#e4dfd3'),
        inkSoft: seriesColor('--ink-soft', isDark ? '#b8b4a9' : '#57564f'),
        go: seriesColor('--signal-go', '#007d30'),
        warn: seriesColor('--signal-warn', '#9c4d00'),
        stop: seriesColor('--signal-stop', '#bc0d20'),
        lavender: seriesColor('--lavender-ink', '#8a5a00'),
      });
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const fetchSummary = useCallback(
    async (signal?: AbortSignal) => {
      try {
        setLoadError(null);
        setIsTableLoading(true);
        const res = await getDashboardSummary(
          {
            range: timeRange,
            attentionFilter,
            page,
            limit,
            search: debouncedSearch,
            sortBy,
            sortOrder,
          },
          signal,
        );
        if (res?.Data) {
          setSummary(res.Data);
        } else {
          setLoadError('Unable to load workspace metrics.');
        }
      } catch (err) {
        if (!isRequestCanceled(err)) {
          console.error('Error fetching dashboard summary:', err);
          setLoadError('Could not load dashboard metrics. Check your connection and retry.');
        }
      } finally {
        if (!signal?.aborted) {
          setIsInitialLoading(false);
          setIsTableLoading(false);
        }
      }
    },
    [timeRange, attentionFilter, page, limit, debouncedSearch, sortBy, sortOrder],
  );

  useEffect(() => {
    const controller = new AbortController();
    void fetchSummary(controller.signal);
    return () => controller.abort();
  }, [fetchSummary]);

  const handleSort = (column: AttentionSortBy) => {
    setPage(1);
    if (sortBy === column) {
      setSortOrder((prev) => (prev === 'ASC' ? 'DESC' : 'ASC'));
    } else {
      setSortBy(column);
      setSortOrder('DESC');
    }
  };

  if (isInitialLoading && !summary) {
    return <DashboardSkeleton />;
  }

  if (loadError && !summary) {
    return (
      <div className="page">
        <div className="page-head">
          <div>
            <h1 className="page-title">Dashboard</h1>
            <p className="page-sub">What the assistant has been doing across your Instagram conversations.</p>
          </div>
        </div>
        <RetryNotice
          title="Could not load dashboard"
          message={loadError}
          onRetry={() => void fetchSummary()}
        />
      </div>
    );
  }

  const metrics = summary?.metrics ?? {
    leadsInPeriod: 0,
    openConversations: 0,
    withHuman: 0,
    buyers: 0,
    buyerShare: 0,
  };
  const pipeline = summary?.pipeline ?? [];
  const interactionData = summary?.chartBuckets ?? [];
  const attentionList = summary?.attention?.items ?? [];
  const attentionPagination = summary?.attention?.pagination ?? DEFAULT_PAGINATION;
  const currentPeriodConfig = TIME_RANGES.find((r) => r.key === timeRange) || TIME_RANGES[0];
  const statusColor = (status: string) => seriesColor(leadStatusColorVar(status), '#94a3b8');

  return (
    <div className="page">
      <div className="page-head flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-sub">What the assistant has been doing across your Instagram conversations.</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 text-[13px] font-medium text-ink-soft sm:inline-flex">
            <Calendar size={14} className="text-ink-faint" />
            Time range:
          </span>
          <div className="segmented" role="group" aria-label="Filter time range">
            {TIME_RANGES.map((r) => (
              <button
                key={r.key}
                type="button"
                aria-pressed={timeRange === r.key}
                onClick={() => {
                  setTimeRange(r.key);
                  setPage(1);
                }}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loadError && (
        <RetryNotice
          title="Dashboard refresh failed"
          message={loadError}
          isRetrying={isTableLoading}
          onRetry={() => void fetchSummary()}
          className="mb-5"
        />
      )}

      {!settingsError && !isConnected && (
        <div className="notice notice-warn mb-6">
          <div>
            <p className="notice-title">Connect Instagram to start replying</p>
            <p className="notice-body">
              Until your Facebook Page is linked, the assistant cannot read messages or reply to comments.
            </p>
          </div>
          <button onClick={() => navigate('/meta-integration')} className="btn btn-primary shrink-0">
            Connect Instagram
          </button>
        </div>
      )}

      {/* Headline KPI row */}
      <div className="metric-grid mb-4">
        {[
          {
            label: 'Leads captured',
            value: metrics.leadsInPeriod,
            note: `${metrics.leadsInPeriod.toLocaleString()} in ${currentPeriodConfig.periodLabel.toLowerCase()}`,
            icon: Users,
            tone: 'tone-blue',
          },
          {
            label: 'Open conversations',
            value: metrics.openConversations,
            note: 'Everything not marked lost',
            icon: MessageCircle,
            tone: 'tone-peach',
          },
          {
            label: 'With a person',
            value: metrics.withHuman,
            note: 'Taken over by your team',
            icon: UserCheck,
            tone: 'tone-lavender',
          },
          {
            label: 'Marked as buyers',
            value: metrics.buyers,
            note: metrics.leadsInPeriod ? `${metrics.buyerShare}% of filtered leads` : 'None yet',
            icon: BadgeCheck,
            tone: 'tone-mint',
          },
        ].map(({ label, value, note, icon: Icon, tone }) => (
          <div key={label} className={`metric ${tone}`}>
            <div className="metric-head">
              <span className="metric-label">{label}</span>
              <span className="icon-tile is-sm"><Icon size={16} /></span>
            </div>
            <span className="metric-figure">{value.toLocaleString()}</span>
            <span className="metric-note">{note}</span>
          </div>
        ))}
      </div>

      {/* Quick Actions Bar */}
      <div className="mb-5 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {[
          { label: 'Open Inbox', hint: 'Review live DMs & replies', to: '/inbox', icon: MessageCircle },
          { label: 'Comment Triggers', hint: 'Post & reel keyword DMs', to: '/automation', icon: Zap },
          { label: 'Brain Base', hint: 'Manage FAQs & PDFs', to: '/knowledge', icon: BookOpen },
          { label: 'Instagram Setup', hint: isConnected ? 'Manage Meta link' : 'Connect Page now', to: '/meta-integration', icon: Shield },
        ].map(({ label, hint, to, icon: Icon }) => (
          <button
            key={to}
            type="button"
            onClick={() => navigate(to)}
            className="surface group flex items-center gap-3 px-3.5 py-2.5 text-left transition-colors hover:border-hairline-strong"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0A0A0A] text-[#FDE351] transition-transform duration-150 group-hover:scale-105 dark:bg-[#FDE351] dark:text-[#0A0A0A]">
              <Icon size={15} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-semibold text-ink">{label}</span>
              <span className="block truncate text-[11.5px] text-ink-soft">{hint}</span>
            </span>
            <ArrowRight size={14} className="shrink-0 text-ink-faint transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-ink" />
          </button>
        ))}
      </div>

      {/* Charts */}
      <div className="mb-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="surface p-5 lg:col-span-2">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="section-title">Leads captured</h2>
              <p className="text-[13px] text-ink-soft">{currentPeriodConfig.periodLabel}</p>
            </div>
            <span className="chip tabular">{metrics.leadsInPeriod.toLocaleString()} leads</span>
          </div>

          {metrics.leadsInPeriod === 0 ? (
            <div className="empty py-12">
              <span className="empty-mark"><TrendingUp /></span>
              <p className="empty-title">No leads in {currentPeriodConfig.periodLabel.toLowerCase()}</p>
              <p className="empty-body">Try selecting a broader range like &quot;All time&quot; to view earlier captured leads.</p>
            </div>
          ) : (
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={interactionData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                  <defs>
                    <linearGradient id="leadFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={palette.fill} stopOpacity={0.38} />
                      <stop offset="95%" stopColor={palette.fill} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={palette.hairline} />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: palette.inkSoft, fontSize: 12 }} dy={6} />
                  <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: palette.inkSoft, fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--surface)',
                      border: '1px solid var(--hairline)',
                      borderRadius: 6,
                      color: 'var(--ink)',
                      fontSize: 13,
                    }}
                    formatter={(value) => [value, 'Leads']}
                  />
                  <Area type="monotone" dataKey="leads" stroke={palette.accent} strokeWidth={2.5} fill="url(#leadFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="surface p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="section-title">Pipeline</h2>
            <span className="text-[12px] text-ink-soft">{currentPeriodConfig.label}</span>
          </div>

          {pipeline.length === 0 ? (
            <div className="empty py-12">
              <span className="empty-mark"><PieChartIcon /></span>
              <p className="empty-title">No leads yet</p>
              <p className="empty-body">Statuses appear here once the assistant has handled its first conversation.</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4">
              <div className="relative h-[160px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pipeline} innerRadius={44} outerRadius={64} paddingAngle={2} dataKey="value" stroke="none" isAnimationActive={false}>
                      {pipeline.map((entry) => (
                        <Cell key={entry.name} fill={statusColor(entry.name)} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value, name) => [value, leadStatusLabel(String(name))]}
                      contentStyle={{
                        background: 'var(--surface)',
                        border: '1px solid var(--hairline)',
                        borderRadius: 6,
                        color: 'var(--ink)',
                        fontSize: 13,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="tabular text-[22px] font-bold leading-none text-ink">{metrics.leadsInPeriod}</span>
                  <span className="mt-1 text-[12px] text-ink-soft">leads</span>
                </div>
              </div>
              <ul className="w-full min-w-0 flex-1 space-y-2">
                {pipeline.map((entry) => (
                  <li key={entry.name} className="flex items-center gap-2.5 text-[14px]">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: statusColor(entry.name) }} aria-hidden="true" />
                    <span className="min-w-0 flex-1 truncate text-ink">{leadStatusLabel(entry.name)}</span>
                    <span className="tabular font-semibold text-ink">{entry.value}</span>
                    <span className="tabular w-9 text-right text-[13px] text-ink-soft">
                      {metrics.leadsInPeriod > 0 ? Math.round((entry.value / metrics.leadsInPeriod) * 100) : 0}%
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Needs Your Attention Section with Server-Side Filtering, Search & Pagination */}
      <div className="surface overflow-hidden">
        <div className="surface-head flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2>Needs your attention</h2>
            <span className="chip tabular-nums">{attentionPagination.total}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="field-icon w-full sm:w-52">
              <Search size={14} />
              <input
                type="search"
                placeholder="Search customer…"
                aria-label="Search attention queue"
                value={attentionSearch}
                onChange={(e) => {
                  setAttentionSearch(e.target.value);
                  setPage(1);
                }}
                className="field py-1.5 text-[13px]"
              />
            </div>

            <div className="segmented" role="group" aria-label="Filter attention list">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'needs_human', label: 'Needs human' },
                  { id: 'hot', label: 'Hot leads' },
                  { id: 'new', label: 'New' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={attentionFilter === tab.id}
                  onClick={() => {
                    setAttentionFilter(tab.id);
                    setPage(1);
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button onClick={() => navigate('/inbox')} className="btn btn-sm">
              Open inbox
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table is-stacked" aria-busy={isTableLoading || undefined}>
            <thead>
              <tr>
                <th className="w-14 is-stacked-hide">S.No</th>
                <th>Customer</th>
                <th>Status</th>
                <th>Handled by</th>
                <th className="max-lg:hidden">Last intent</th>
                <th className="num">
                  <button
                    type="button"
                    onClick={() => handleSort('lead_score')}
                    className="inline-flex items-center justify-end gap-1 font-inherit hover:text-ink"
                  >
                    Score <ArrowUpDown size={11} />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {isTableLoading ? (
                <TableRowsSkeleton cols={6} rows={Math.min(limit, 5)} hasIndexCol />
              ) : attentionList.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <div className="empty">
                      <span className="empty-mark"><CheckCircle2 /></span>
                      <p className="empty-title">Nothing waiting</p>
                      <p className="empty-body">
                        Every conversation matching this filter is either resolved or with the assistant.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                attentionList.map((lead, idx) => {
                  const sNo = (attentionPagination.page - 1) * attentionPagination.limit + idx + 1;
                  return (
                    <tr
                      key={lead.id}
                      onClick={() => navigate('/inbox', { state: { leadId: lead.id } })}
                      className="cursor-pointer"
                    >
                      <td className="tabular-nums text-[13px] text-ink-soft is-stacked-hide">{sNo}</td>
                      <td>
                        <div className="flex items-center gap-3">
                          {lead.profile_pic_url ? (
                            <img
                              src={lead.profile_pic_url}
                              alt={lead.customer_name}
                              className="h-7 w-7 shrink-0 rounded-full object-cover"
                              onError={(e) => {
                                (e.currentTarget as HTMLElement).style.display = 'none';
                                const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                                if (fallback) fallback.style.display = 'inline-flex';
                              }}
                            />
                          ) : null}
                          <span
                            className="avatar-initial"
                            style={{
                              width: 28,
                              height: 28,
                              fontSize: 12,
                              display: lead.profile_pic_url ? 'none' : 'inline-flex',
                            }}
                          >
                            {lead.customer_name?.[0] || '?'}
                          </span>
                          <div className="min-w-0">
                            <div className="truncate font-medium">{lead.customer_name}</div>
                            <div className="truncate text-[13px] text-ink-soft">@{lead.instagram_username || lead.instagram_handle}</div>
                          </div>
                        </div>
                      </td>
                      <td data-label="Status"><LeadStatusChip status={lead.lead_status} /></td>
                      <td data-label="Handled by"><HandlerChip human={lead.human_agent_active} /></td>
                      <td data-label="Last intent" className="max-lg:hidden text-ink-soft">{lead.last_intent || '—'}</td>
                      <td data-label="Score" className="num font-medium">{formatScore(lead.lead_score)}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          page={attentionPagination.page}
          limit={attentionPagination.limit}
          total={attentionPagination.total}
          totalPages={attentionPagination.totalPages}
          pageSizeOptions={[8, 15, 30]}
          disabled={isTableLoading}
          itemLabel="threads"
          onPageChange={setPage}
          onLimitChange={(nextLimit) => {
            setLimit(nextLimit);
            setPage(1);
          }}
        />
      </div>
    </div>
  );
};

export default Dashboard;
