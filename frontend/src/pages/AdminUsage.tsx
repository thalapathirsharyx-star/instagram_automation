import React, { useCallback, useEffect, useState } from 'react';
import { Activity, ArrowUpDown, Cloud, Search, Server } from 'lucide-react';
import { getAdminClientsPaginated, type CompanyAdminData } from '../api/admin.api';
import { isRequestCanceled } from '../lib/axios';
import { aiMessagesFor, PLAN_ORDER } from '../lib/planLimits';
import { Pagination } from '../components/Pagination';
import { RetryNotice } from '../components/RetryNotice';
import { TableRowsSkeleton } from '../components/Skeleton';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import type { PaginationMeta } from '../models/crm.models';

type SortBy = 'monthly_ai_usage' | 'name' | 'plan';

const DEFAULT_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
};

const AdminUsage: React.FC = () => {
  const [clients, setClients] = useState<CompanyAdminData[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>(DEFAULT_PAGINATION);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebouncedValue(searchTerm, 300);
  const [planFilter, setPlanFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortBy>('monthly_ai_usage');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('DESC');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const fetchClients = useCallback(
    async (signal?: AbortSignal) => {
      try {
        setIsLoading(true);
        setLoadError(null);
        const res = await getAdminClientsPaginated(
          {
            page,
            limit,
            search: debouncedSearch,
            plan: planFilter,
            sortBy,
            sortOrder,
          },
          signal,
        );
        setClients(res?.Data || []);
        setPagination(res?.Pagination ?? { ...DEFAULT_PAGINATION, page, limit, total: res?.Data?.length ?? 0 });
      } catch (err) {
        if (!isRequestCanceled(err)) {
          console.error('Failed to fetch usage metrics:', err);
          setLoadError('Unable to load tenant usage statistics. Retry to continue.');
        }
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    [page, limit, debouncedSearch, planFilter, sortBy, sortOrder],
  );

  useEffect(() => {
    const controller = new AbortController();
    void fetchClients(controller.signal);
    return () => controller.abort();
  }, [fetchClients]);

  const handleSort = (column: SortBy) => {
    setPage(1);
    if (sortBy === column) {
      setSortOrder((prev) => (prev === 'ASC' ? 'DESC' : 'ASC'));
    } else {
      setSortBy(column);
      setSortOrder(column === 'monthly_ai_usage' ? 'DESC' : 'ASC');
    }
  };

  return (
    <div className="page">
      <div className="page-head flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="page-title">AI usage by client</h1>
          <p className="page-sub">Monitor API consumption, token utilization, and rate limits across all SaaS accounts.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="field-icon w-full sm:w-64">
            <Search size={15} />
            <input
              type="search"
              placeholder="Search name or email"
              aria-label="Search tenants"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className="field"
            />
          </div>
          <select
            aria-label="Filter usage by plan"
            value={planFilter}
            onChange={(e) => {
              setPlanFilter(e.target.value);
              setPage(1);
            }}
            className="field w-auto min-w-[132px]"
          >
            <option value="all">All plans</option>
            {PLAN_ORDER.map((tier) => (
              <option key={tier} value={tier}>
                {tier}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loadError && (
        <RetryNotice
          title="Could not load usage metrics"
          message={loadError}
          isRetrying={isLoading}
          onRetry={() => void fetchClients()}
          className="mb-4"
        />
      )}

      <section className="surface overflow-hidden">
        <div className="surface-head">
          <h2>
            Usage this month
            {!isLoading && <span className="chip tabular-nums">{pagination.total.toLocaleString()} tenants</span>}
          </h2>
          <Activity size={16} className="text-ink-faint" aria-hidden="true" />
        </div>

        <div className="table-wrap">
          <table className="data-table" aria-busy={isLoading || undefined}>
            <thead>
              <tr>
                <th className="w-16">S.No</th>
                <th>
                  <button
                    type="button"
                    onClick={() => handleSort('name')}
                    className="inline-flex items-center gap-1 font-inherit hover:text-ink"
                  >
                    Client <ArrowUpDown size={11} />
                  </button>
                </th>
                <th>
                  <button
                    type="button"
                    onClick={() => handleSort('plan')}
                    className="inline-flex items-center gap-1 font-inherit hover:text-ink"
                  >
                    Plan <ArrowUpDown size={11} />
                  </button>
                </th>
                <th className="num">
                  <button
                    type="button"
                    onClick={() => handleSort('monthly_ai_usage')}
                    className="inline-flex items-center justify-end gap-1 font-inherit hover:text-ink"
                  >
                    AI queries this month <ArrowUpDown size={11} />
                  </button>
                </th>
                <th>Capacity used</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <TableRowsSkeleton cols={5} rows={Math.min(limit, 8)} hasIndexCol />
              ) : clients.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <div className="empty py-12">
                      <span className="empty-mark"><Cloud /></span>
                      <p className="empty-title">No tenants found</p>
                      <p className="empty-body">Try clearing your search or plan filter.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                clients.map((client, idx) => {
                  const sNo = (pagination.page - 1) * pagination.limit + idx + 1;
                  const limitCount = aiMessagesFor(client.plan);
                  const usage = client.monthly_ai_usage || 0;
                  const percent = Math.min(100, Math.round((usage / Math.max(1, limitCount)) * 100));
                  const level = percent > 90 ? 'stop' : percent > 75 ? 'warn' : 'ok';

                  return (
                    <tr key={client.id}>
                      <td className="tabular-nums text-[13px] text-ink-soft">{sNo}</td>
                      <td>
                        <div className="flex items-center gap-3">
                          <span className="icon-tile is-neutral"><Server size={17} /></span>
                          <div className="min-w-0">
                            <div className="truncate font-medium text-ink">{client.name || 'Unknown'}</div>
                            <div className="truncate text-[13px] text-ink-soft">{client.email || 'No email'}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={client.plan && client.plan !== 'Free' ? 'chip chip-orange' : 'chip'}>
                          {client.plan || 'Free'}
                        </span>
                      </td>
                      <td className="num">
                        <span className="font-semibold text-ink">{usage.toLocaleString()}</span>
                        <span className="text-[13px] text-ink-soft"> / {limitCount.toLocaleString()}</span>
                      </td>
                      <td>
                        <div className="flex w-44 items-center gap-3">
                          <div
                            className="meter flex-grow"
                            role="progressbar"
                            aria-label={`${client.name || 'Client'} capacity used`}
                            aria-valuenow={percent}
                            aria-valuemin={0}
                            aria-valuemax={100}
                          >
                            <span
                              style={{ width: `${percent}%` }}
                              className={level === 'stop' ? '!bg-signal-stop' : level === 'warn' ? '!bg-signal-warn' : ''}
                            />
                          </div>
                          <span
                            className={`w-10 text-right text-[13px] font-medium tabular-nums ${
                              level === 'stop' ? 'text-signal-stop' : level === 'warn' ? 'text-signal-warn' : 'text-ink-soft'
                            }`}
                          >
                            {percent}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          page={pagination.page}
          limit={pagination.limit}
          total={pagination.total}
          totalPages={pagination.totalPages}
          disabled={isLoading}
          itemLabel="tenants"
          onPageChange={setPage}
          onLimitChange={(nextLimit) => {
            setLimit(nextLimit);
            setPage(1);
          }}
        />
      </section>
    </div>
  );
};

export default AdminUsage;
