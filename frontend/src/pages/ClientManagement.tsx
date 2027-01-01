import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpDown,
  Building2,
  Calendar,
  MapPin,
  Search,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import api, { isRequestCanceled } from '../lib/axios';
import { getAdminClientsPaginated, type CompanyAdminData } from '../api/admin.api';
import { useToast } from '../context/ToastContext';
import { ConfirmModal } from '../components/ConfirmModal';
import { Pagination } from '../components/Pagination';
import { RetryNotice } from '../components/RetryNotice';
import { TableRowsSkeleton } from '../components/Skeleton';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { aiMessagesFor, PLAN_ORDER } from '../lib/planLimits';
import type { PaginationMeta } from '../models/crm.models';

type StatusFilter = 'all' | 'active' | 'suspended';
type SortBy = 'created_on' | 'name' | 'plan' | 'monthly_ai_usage' | 'userCount' | 'leadCount';

const StatusBadge: React.FC<{ status: boolean }> = ({ status }) => (
  <span className={status ? 'chip chip-go' : 'chip chip-stop'}>
    {status ? <ShieldCheck size={12} /> : <ShieldAlert size={12} />}
    {status ? 'Active' : 'Suspended'}
  </span>
);

const DEFAULT_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
};

const ClientManagement: React.FC = () => {
  const { toast } = useToast();

  const [clients, setClients] = useState<CompanyAdminData[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>(DEFAULT_PAGINATION);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebouncedValue(searchTerm, 300);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [planFilter, setPlanFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortBy>('created_on');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('DESC');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [confirmSuspend, setConfirmSuspend] = useState<CompanyAdminData | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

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
            status: statusFilter,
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
          console.error('Failed to fetch clients:', err);
          setLoadError('Could not load client workspaces. Check your connection and retry.');
        }
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    [page, limit, debouncedSearch, statusFilter, planFilter, sortBy, sortOrder],
  );

  useEffect(() => {
    const controller = new AbortController();
    void fetchClients(controller.signal);
    return () => controller.abort();
  }, [fetchClients]);

  const handleToggleStatus = async (id: string) => {
    try {
      setTogglingId(id);
      await api.patch(`/Company/Admin/ToggleStatus/${id}`);
      setClients((prev) => prev.map((c) => (c.id === id ? { ...c, status: !c.status } : c)));
      toast.success('Client status updated');
    } catch (err) {
      console.error('Failed to toggle status:', err);
      toast.error('Failed to update client status');
    } finally {
      setTogglingId(null);
    }
  };

  const requestToggleStatus = (client: CompanyAdminData) => {
    if (client.status) setConfirmSuspend(client);
    else void handleToggleStatus(client.id);
  };

  const handleSort = (column: SortBy) => {
    setPage(1);
    if (sortBy === column) {
      setSortOrder((prev) => (prev === 'ASC' ? 'DESC' : 'ASC'));
    } else {
      setSortBy(column);
      setSortOrder(column === 'name' || column === 'plan' ? 'ASC' : 'DESC');
    }
  };

  const hasFilters = Boolean(debouncedSearch || statusFilter !== 'all' || planFilter !== 'all');

  return (
    <div className="page">
      <div className="page-head flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Clients</h1>
          <p className="page-sub">Monitor and manage all company tenants on the platform.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="field-icon w-full sm:w-64">
            <Search size={15} />
            <input
              type="search"
              placeholder="Search name or email"
              aria-label="Search clients"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className="field"
            />
          </div>

          <select
            aria-label="Filter by plan"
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

          <div className="segmented" role="group" aria-label="Filter by workspace status">
            {(['all', 'active', 'suspended'] as const).map((status) => (
              <button
                key={status}
                type="button"
                aria-pressed={statusFilter === status}
                onClick={() => {
                  setStatusFilter(status);
                  setPage(1);
                }}
              >
                {status === 'all' ? 'All' : status === 'active' ? 'Active' : 'Suspended'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loadError && (
        <RetryNotice
          title="Could not load clients"
          message={loadError}
          isRetrying={isLoading}
          onRetry={() => void fetchClients()}
          className="mb-4"
        />
      )}

      <section className="surface overflow-hidden">
        <div className="surface-head flex-wrap gap-2">
          <h2>
            All clients
            {!isLoading && <span className="chip tabular-nums">{pagination.total.toLocaleString()}</span>}
          </h2>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setPlanFilter('all');
                setPage(1);
              }}
              className="btn btn-ghost btn-sm"
            >
              Clear filters
            </button>
          )}
        </div>

        <div className="table-wrap">
          <table className="data-table min-w-[1000px]" aria-busy={isLoading || undefined}>
            <thead>
              <tr>
                <th className="w-16">S.No</th>
                <th>
                  <button
                    type="button"
                    onClick={() => handleSort('name')}
                    className="inline-flex items-center gap-1 font-inherit hover:text-ink"
                  >
                    Company <ArrowUpDown size={11} />
                  </button>
                </th>
                <th>
                  <button
                    type="button"
                    onClick={() => handleSort('created_on')}
                    className="inline-flex items-center gap-1 font-inherit hover:text-ink"
                  >
                    Details <ArrowUpDown size={11} />
                  </button>
                </th>
                <th>
                  <button
                    type="button"
                    onClick={() => handleSort('monthly_ai_usage')}
                    className="inline-flex items-center gap-1 font-inherit hover:text-ink"
                  >
                    Plan and usage <ArrowUpDown size={11} />
                  </button>
                </th>
                <th>
                  <button
                    type="button"
                    onClick={() => handleSort('leadCount')}
                    className="inline-flex items-center gap-1 font-inherit hover:text-ink"
                  >
                    Activity <ArrowUpDown size={11} />
                  </button>
                </th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <TableRowsSkeleton cols={7} rows={Math.min(limit, 8)} hasIndexCol />
              ) : clients.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className="empty py-12">
                      <span className="empty-mark">{hasFilters ? <Search /> : <Building2 />}</span>
                      <p className="empty-title">{hasFilters ? 'No clients match' : 'No clients yet'}</p>
                      <p className="empty-body">
                        {hasFilters
                          ? 'Try clearing your search or switching filters.'
                          : 'Workspaces appear here when businesses sign up.'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                clients.map((client, idx) => {
                  const sNo = (pagination.page - 1) * pagination.limit + idx + 1;
                  return (
                    <tr key={client.id}>
                      <td className="tabular-nums text-[13px] text-ink-soft">{sNo}</td>
                      <td>
                        <div className="flex items-center gap-3">
                          <span className="icon-tile is-neutral"><Building2 size={18} /></span>
                          <div className="min-w-0">
                            <div className="truncate font-medium text-ink">{client.name}</div>
                            <div className="truncate text-[13px] text-ink-soft">{client.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="space-y-1 text-[13px]">
                          <div className="flex items-center gap-1.5 text-ink">
                            <MapPin size={13} className="text-ink-faint" /> {client.country?.name || 'Global'}
                          </div>
                          <div className="flex items-center gap-1.5 text-ink-soft">
                            <Calendar size={13} className="text-ink-faint" /> Joined{' '}
                            {client.created_on ? new Date(client.created_on).toLocaleDateString() : '—'}
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className={client.plan && client.plan !== 'Free' ? 'chip chip-accent' : 'chip'}>
                              {client.plan || 'Free'}
                            </span>
                            {client.is_complimentary && <span className="chip chip-warn">Complimentary</span>}
                            {client.subscription_status === 'expired' && <span className="chip chip-stop">Expired</span>}
                            {client.subscription_status === 'cancelled' && <span className="chip chip-warn">Cancelled</span>}
                            {client.plan_expires_at ? (
                              <span className="text-[13px] text-ink-soft">
                                until {new Date(client.plan_expires_at).toLocaleDateString()}
                              </span>
                            ) : client.plan && client.plan !== 'Free' ? (
                              <span className="text-[13px] text-ink-soft">No expiry</span>
                            ) : null}
                          </div>
                          <div className="text-[13px] text-ink-soft">
                            <span className="font-medium tabular-nums text-ink">
                              {(client.monthly_ai_usage || 0).toLocaleString()}
                            </span>
                            {' / '}
                            <span className="tabular-nums">{aiMessagesFor(client.plan).toLocaleString()}</span> AI replies
                          </div>
                        </div>
                      </td>
                      <td>
                        <dl className="flex gap-5 tabular-nums">
                          <div>
                            <dd className="text-[15px] font-semibold text-ink">{client.userCount}</dd>
                            <dt className="text-[12px] text-ink-soft">users</dt>
                          </div>
                          <div>
                            <dd className="text-[15px] font-semibold text-ink">{client.leadCount}</dd>
                            <dt className="text-[12px] text-ink-soft">leads</dt>
                          </div>
                        </dl>
                      </td>
                      <td>
                        <StatusBadge status={client.status} />
                      </td>
                      <td className="text-right">
                        <div className="flex justify-end gap-2">
                          <Link
                            to={`/admin/clients/${client.id}/subscription`}
                            state={{ clientName: client.name }}
                            className="btn btn-sm whitespace-nowrap"
                          >
                            <SlidersHorizontal size={13} /> Manage plan
                          </Link>
                          <button
                            type="button"
                            disabled={togglingId === client.id}
                            onClick={() => requestToggleStatus(client)}
                            className={`btn btn-sm whitespace-nowrap ${client.status ? 'btn-danger-soft' : ''}`}
                          >
                            {client.status ? 'Suspend' : 'Activate'}
                          </button>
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
          itemLabel="clients"
          onPageChange={setPage}
          onLimitChange={(nextLimit) => {
            setLimit(nextLimit);
            setPage(1);
          }}
        />
      </section>

      <ConfirmModal
        isOpen={confirmSuspend !== null}
        title={`Suspend ${confirmSuspend?.name ?? 'this client'}?`}
        message="Everyone in this workspace loses access and its automations stop replying until you activate it again."
        confirmText="Suspend"
        cancelText="Cancel"
        type="danger"
        onConfirm={async () => {
          if (confirmSuspend) await handleToggleStatus(confirmSuspend.id);
          setConfirmSuspend(null);
        }}
        onCancel={() => setConfirmSuspend(null)}
      />
    </div>
  );
};

export default ClientManagement;
