import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpDown,
  Clock,
  CreditCard,
  ListFilter,
  Search,
  UserPlus,
  Zap,
} from 'lucide-react';
import { getAdminActivityFeed, type AdminActivityEvent } from '../api/admin.api';
import { isRequestCanceled } from '../lib/axios';
import { Pagination } from '../components/Pagination';
import { RetryNotice } from '../components/RetryNotice';
import { ListRowsSkeleton, MetricGridSkeleton } from '../components/Skeleton';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import type { PaginationMeta } from '../models/crm.models';

const DEFAULT_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
};

const AdminActivity: React.FC = () => {
  const [events, setEvents] = useState<AdminActivityEvent[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>(DEFAULT_PAGINATION);
  const [summary, setSummary] = useState({ newClientCount: 0, planUpgradeCount: 0, highUsageCount: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [filter, setFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebouncedValue(searchTerm, 300);
  const [sortOrder, setSortOrder] = useState<'DESC' | 'ASC'>('DESC');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const fetchActivity = useCallback(
    async (signal?: AbortSignal) => {
      try {
        setIsLoading(true);
        setLoadError(null);
        const res = await getAdminActivityFeed(
          {
            page,
            limit,
            type: filter,
            search: debouncedSearch,
            sortOrder,
          },
          signal,
        );
        setEvents(res?.Data || []);
        setPagination(res?.Pagination ?? DEFAULT_PAGINATION);
        if (res?.Summary) {
          setSummary(res.Summary);
        }
      } catch (err) {
        if (!isRequestCanceled(err)) {
          console.error('Failed to fetch activity data:', err);
          setLoadError('Unable to load platform activity events. Check your connection and retry.');
        }
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    [page, limit, filter, debouncedSearch, sortOrder],
  );

  useEffect(() => {
    const controller = new AbortController();
    void fetchActivity(controller.signal);
    return () => controller.abort();
  }, [fetchActivity]);

  const formatTime = (ts: string) => {
    try {
      const date = new Date(ts);
      const now = new Date();
      const diff = now.getTime() - date.getTime();
      const mins = Math.floor(diff / 60000);
      if (mins < 1) return 'Just now';
      if (mins < 60) return `${mins}m ago`;
      const hours = Math.floor(mins / 60);
      if (hours < 24) return `${hours}h ago`;
      const days = Math.floor(hours / 24);
      if (days < 7) return `${days}d ago`;
      return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    } catch {
      return 'Recently';
    }
  };

  const renderEventIcon = (item: AdminActivityEvent) => {
    if (item.type === 'new_client') return { tone: 'is-go', icon: <UserPlus size={16} /> };
    if (item.type === 'plan_upgrade') return { tone: 'is-neutral', icon: <CreditCard size={16} /> };
    if (item.severity === 'critical') return { tone: 'is-stop', icon: <AlertTriangle size={16} /> };
    return { tone: 'is-warn', icon: <Zap size={16} /> };
  };

  const filterButtons = [
    { key: 'all', label: 'All events' },
    { key: 'new_client', label: 'Signups' },
    { key: 'plan_upgrade', label: 'Plan changes' },
    { key: 'high_usage', label: 'Usage alerts' },
  ];

  return (
    <div className="page">
      <div className="page-head flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Activity log</h1>
          <p className="page-sub">Server-backed audit trail of workspace signups, subscription changes, and API warnings.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="field-icon w-full sm:w-64">
            <Search size={15} />
            <input
              type="search"
              placeholder="Search tenant or event"
              aria-label="Search activity events"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className="field"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setSortOrder((prev) => (prev === 'DESC' ? 'ASC' : 'DESC'));
              setPage(1);
            }}
            className="btn btn-sm"
          >
            <ArrowUpDown size={14} /> {sortOrder === 'DESC' ? 'Newest first' : 'Oldest first'}
          </button>
        </div>
      </div>

      {loadError && (
        <RetryNotice
          title="Could not load activity log"
          message={loadError}
          isRetrying={isLoading}
          onRetry={() => void fetchActivity()}
          className="mb-4"
        />
      )}

      <div className="stack">
        {isLoading && events.length === 0 ? (
          <MetricGridSkeleton count={3} />
        ) : (
          <div className="metric-grid">
            {[
              { label: 'Signups', value: summary.newClientCount, icon: UserPlus, tone: 'tone-mint' },
              { label: 'Plan changes', value: summary.planUpgradeCount, icon: CreditCard, tone: 'tone-blue' },
              { label: 'Usage alerts', value: summary.highUsageCount, icon: AlertTriangle, tone: 'tone-amber' },
            ].map(({ label, value, icon: Icon, tone }) => (
              <div key={label} className={`metric ${tone}`}>
                <div className="metric-head">
                  <span className="metric-label">{label}</span>
                  <span className="icon-tile is-sm"><Icon size={16} /></span>
                </div>
                <span className="metric-figure">{value.toLocaleString()}</span>
              </div>
            ))}
          </div>
        )}

        <section className="surface overflow-hidden">
          <div className="surface-head flex-wrap gap-3">
            <h2>
              <span className="icon-tile is-sm"><Activity size={16} /></span>
              Events
              {!isLoading && <span className="chip tabular-nums">{pagination.total.toLocaleString()}</span>}
            </h2>
            <div className="segmented" role="group" aria-label="Filter events">
              {filterButtons.map((btn) => (
                <button
                  key={btn.key}
                  type="button"
                  aria-pressed={filter === btn.key}
                  onClick={() => {
                    setFilter(btn.key);
                    setPage(1);
                  }}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <ListRowsSkeleton rows={Math.min(limit, 8)} />
          ) : events.length === 0 ? (
            <div className="empty py-12">
              <span className="empty-mark"><ListFilter /></span>
              <p className="empty-title">No events</p>
              <p className="empty-body">Nothing matching this filter has happened yet.</p>
            </div>
          ) : (
            <ul className="divide-y divide-hairline">
              {events.map((item, idx) => {
                const { tone, icon } = renderEventIcon(item);
                const sNo = (pagination.page - 1) * pagination.limit + idx + 1;
                return (
                  <li key={item.id} className="flex items-start gap-4 px-5 py-4">
                    <span className={`icon-tile ${tone}`}>{icon}</span>
                    <div className="min-w-0 flex-grow">
                      <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                        <p className="flex items-center gap-2 text-[15px] font-medium text-ink">
                          <span className="text-[12px] font-semibold tabular-nums text-ink-faint">#{sNo}</span>
                          <span>{item.title}</span>
                        </p>
                        <time
                          dateTime={item.timestamp}
                          className="flex shrink-0 items-center gap-1.5 text-[13px] text-ink-soft"
                        >
                          <Clock size={12} /> {formatTime(item.timestamp)}
                        </time>
                      </div>
                      <p className="mt-0.5 text-[14px] leading-relaxed text-ink-soft">{item.description}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <Pagination
            page={pagination.page}
            limit={pagination.limit}
            total={pagination.total}
            totalPages={pagination.totalPages}
            disabled={isLoading}
            itemLabel="events"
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

export default AdminActivity;
