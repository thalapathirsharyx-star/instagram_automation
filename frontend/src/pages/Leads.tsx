import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getLeadsPaginated } from '../api/crm.api';
import type { Lead, PaginationMeta } from '../models/crm.models';
import { isRequestCanceled } from '../lib/axios';
import { Search, ExternalLink, X, RefreshCw, Users, MessageSquare, ArrowUpDown } from 'lucide-react';
import { formatScore, scorePercent, leadStatusLabel } from '../lib/leadStatus';
import { LeadStatusChip, HandlerChip } from '../components/LeadStatusChip';
import { Pagination } from '../components/Pagination';
import { RetryNotice } from '../components/RetryNotice';
import { TableRowsSkeleton } from '../components/Skeleton';
import { useDebouncedValue } from '../hooks/useDebouncedValue';

const STATUS_FILTERS = ['All', 'New', 'Hot', 'Needs_Human', 'Handoff', 'Buyer', 'Lost'] as const;
type SortBy = 'last_message_time' | 'lead_score' | 'customer_name';

const DEFAULT_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
};

const Leads: React.FC = () => {
  const navigate = useNavigate();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>(DEFAULT_PAGINATION);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebouncedValue(searchTerm, 300);
  const [statusFilter, setStatusFilter] = useState<(typeof STATUS_FILTERS)[number]>('All');
  const [sortBy, setSortBy] = useState<SortBy>('last_message_time');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('DESC');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  const fetchLeads = useCallback(
    async (signal?: AbortSignal) => {
      try {
        setIsLoading(true);
        setLoadError(null);
        const res = await getLeadsPaginated(
          {
            qualified: true,
            page,
            limit,
            search: debouncedSearch,
            status: statusFilter,
            sortBy,
            sortOrder,
          },
          signal,
        );
        setLeads(res?.Data || []);
        setPagination(res?.Pagination ?? DEFAULT_PAGINATION);
        if (res?.Counts) setCounts(res.Counts);
      } catch (error) {
        if (!isRequestCanceled(error)) {
          console.error('Error fetching leads:', error);
          setLoadError('Unable to load qualified leads. Check your connection and retry.');
        }
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    [page, limit, debouncedSearch, statusFilter, sortBy, sortOrder],
  );

  useEffect(() => {
    const controller = new AbortController();
    void fetchLeads(controller.signal);
    return () => controller.abort();
  }, [fetchLeads]);

  // Escape closes the detail panel
  useEffect(() => {
    if (!selectedLead) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedLead(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedLead]);

  const handleSort = (column: SortBy) => {
    setPage(1);
    if (sortBy === column) {
      setSortOrder((prev) => (prev === 'ASC' ? 'DESC' : 'ASC'));
    } else {
      setSortBy(column);
      setSortOrder(column === 'customer_name' ? 'ASC' : 'DESC');
    }
  };

  const hasFilters = Boolean(debouncedSearch || statusFilter !== 'All');
  const totalAll = counts.All ?? pagination.total;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Leads</h1>
          <p className="page-sub">Everyone the assistant has talked to, scored by how close they are to buying.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search size={15} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-faint" />
            <input
              type="search"
              placeholder="Search name or handle"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className="field w-full pl-8 sm:w-64"
              aria-label="Search leads"
            />
          </div>
          <button onClick={() => void fetchLeads()} className="btn" disabled={isLoading}>
            <RefreshCw size={15} className={isLoading ? 'animate-spin' : undefined} />
            Refresh
          </button>
        </div>
      </div>

      {loadError && (
        <RetryNotice
          title="Could not load leads"
          message={loadError}
          isRetrying={isLoading}
          onRetry={() => void fetchLeads()}
          className="mb-4"
        />
      )}

      {/* Phones get a select: seven segments do not fit and would scroll out of sight. */}
      <label className="mb-4 block sm:hidden">
        <span className="sr-only">Filter by status</span>
        <select
          className="field"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as (typeof STATUS_FILTERS)[number]);
            setPage(1);
          }}
        >
          {STATUS_FILTERS.map((status) => {
            const count = counts[status] ?? 0;
            return (
              <option key={status} value={status}>
                {status === 'All' ? 'All statuses' : leadStatusLabel(status)} ({count})
              </option>
            );
          })}
        </select>
      </label>

      <div className="segmented mb-4 hidden w-fit max-w-full sm:flex" role="group" aria-label="Filter by status">
        {STATUS_FILTERS.map((status) => {
          const count = counts[status] ?? 0;
          return (
            <button
              key={status}
              type="button"
              onClick={() => {
                setStatusFilter(status);
                setPage(1);
              }}
              aria-pressed={statusFilter === status}
            >
              {status === 'All' ? 'All' : leadStatusLabel(status)} <span className="count">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="surface overflow-hidden">
        <div className="table-wrap">
          <table className="data-table is-stacked" aria-busy={isLoading || undefined}>
            <thead>
              <tr>
                <th className="w-14 is-stacked-hide">S.No</th>
                <th>
                  <button
                    type="button"
                    onClick={() => handleSort('customer_name')}
                    className="inline-flex items-center gap-1 font-inherit hover:text-ink"
                  >
                    Customer <ArrowUpDown size={11} />
                  </button>
                </th>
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
                <th><span className="sr-only">Details</span></th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <TableRowsSkeleton cols={7} rows={Math.min(limit, 8)} hasIndexCol />
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className="empty">
                      <span className="empty-mark">{totalAll === 0 && !hasFilters ? <Users /> : <Search />}</span>
                      <p className="empty-title">
                        {totalAll === 0 && !hasFilters ? 'No leads yet' : 'Nothing matches that'}
                      </p>
                      <p className="empty-body">
                        {totalAll === 0 && !hasFilters
                          ? 'Leads appear here as soon as someone messages your Instagram account.'
                          : 'Clear the search or pick a different status.'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                leads.map((lead, idx) => {
                  const sNo = (pagination.page - 1) * pagination.limit + idx + 1;
                  return (
                    <tr
                      key={lead.id}
                      className="cursor-pointer"
                      onClick={() => setSelectedLead(lead)}
                    >
                      <td className="tabular-nums text-[13px] text-ink-soft is-stacked-hide">{sNo}</td>
                      <td>
                        <div className="flex items-center gap-3">
                          {lead.profile_pic_url ? (
                            <img
                              src={lead.profile_pic_url}
                              alt={lead.customer_name}
                              className="h-8 w-8 shrink-0 rounded-full object-cover"
                              onError={(e) => {
                                (e.currentTarget as HTMLElement).style.display = 'none';
                                const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                                if (fallback) fallback.style.display = 'inline-flex';
                              }}
                            />
                          ) : null}
                          <span
                            className="avatar-initial border-0 bg-[#0A0A0A] text-[#FDE351] dark:bg-[#FDE351] dark:text-[#0A0A0A]"
                            style={{ display: lead.profile_pic_url ? 'none' : 'inline-flex' }}
                          >
                            {lead.customer_name?.[0] || 'U'}
                          </span>
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedLead(lead);
                              }}
                              className="block max-w-full truncate rounded-[4px] text-left font-medium text-ink decoration-[#D8B020] decoration-2 underline-offset-2 hover:underline"
                            >
                              {lead.customer_name}
                            </button>
                            <div className="truncate text-[13px] text-ink-soft">
                              @{lead.instagram_username || lead.instagram_handle}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td data-label="Status"><LeadStatusChip status={lead.lead_status} /></td>
                      <td data-label="Handled by"><HandlerChip human={lead.human_agent_active} /></td>
                      <td data-label="Last intent" className="max-w-[220px] truncate text-ink-soft max-lg:hidden">
                        {lead.last_intent || '—'}
                      </td>
                      <td data-label="Score" className="num">
                        <div className="flex items-center justify-end gap-2.5">
                          <span className="meter w-16 shrink-0 max-lg:hidden" aria-hidden="true">
                            <span
                              style={{
                                width: `${scorePercent(lead.lead_score)}%`,
                                background: (lead.lead_score || 0) >= 7 ? '#d8b020' : 'var(--viridian)',
                              }}
                            />
                          </span>
                          <span className="w-7 text-right font-medium">{formatScore(lead.lead_score)}</span>
                        </div>
                      </td>
                      <td className="w-10 text-right is-stacked-hide">
                        <ExternalLink size={15} className="inline text-ink-faint" aria-hidden="true" />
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
          pageSizeOptions={[10, 20, 50]}
          disabled={isLoading}
          itemLabel="leads"
          onPageChange={setPage}
          onLimitChange={(nextLimit) => {
            setLimit(nextLimit);
            setPage(1);
          }}
        />
      </div>

      {selectedLead && (
        <div className="modal-backdrop" onClick={() => setSelectedLead(null)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="lead-name"
            className="modal modal-lg max-w-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-head">
              <div className="flex min-w-0 items-center gap-3">
                {selectedLead.profile_pic_url ? (
                  <img
                    src={selectedLead.profile_pic_url}
                    alt={selectedLead.customer_name}
                    className="h-10 w-10 shrink-0 rounded-full object-cover"
                    onError={(e) => {
                      (e.currentTarget as HTMLElement).style.display = 'none';
                      const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                      if (fallback) fallback.style.display = 'inline-flex';
                    }}
                  />
                ) : null}
                <span
                  className="avatar-initial h-10 w-10 border-0 bg-[#0A0A0A] text-[#FDE351] dark:bg-[#FDE351] dark:text-[#0A0A0A]"
                  style={{ display: selectedLead.profile_pic_url ? 'none' : 'inline-flex' }}
                >
                  {selectedLead.customer_name?.[0] || 'U'}
                </span>
                <div className="min-w-0">
                  <h2 id="lead-name" className="truncate">{selectedLead.customer_name}</h2>
                  <p className="truncate text-[13px] text-ink-soft">
                    @{selectedLead.instagram_username || selectedLead.instagram_handle}
                  </p>
                </div>
              </div>
              <button onClick={() => setSelectedLead(null)} className="btn btn-ghost btn-icon btn-sm" aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <div className="modal-body space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <span className="label">Status</span>
                  <div className="mt-1"><LeadStatusChip status={selectedLead.lead_status} /></div>
                </div>
                <div>
                  <span className="label">Handled by</span>
                  <div className="mt-1"><HandlerChip human={selectedLead.human_agent_active} /></div>
                </div>
                <div>
                  <span className="label">Lead score</span>
                  <p className="mt-1 text-[17px] font-semibold tabular-nums">
                    {formatScore(selectedLead.lead_score)} <span className="text-[14px] font-normal text-ink-soft">/ 10</span>
                  </p>
                </div>
              </div>

              <div>
                <span className="label">Last intent</span>
                <p className="mt-1.5 rounded-lg border border-hairline bg-porcelain px-3.5 py-2.5 text-[14px]">
                  {selectedLead.last_intent || 'No specific buying intent captured yet.'}
                </p>
              </div>

              <div>
                <span className="label">AI conversation summary</span>
                <p className="mt-1.5 rounded-lg border border-hairline bg-porcelain px-3.5 py-3 text-[14px] leading-relaxed text-ink-soft">
                  {selectedLead.conversation_summary || 'AI will generate a conversation summary after a few messages.'}
                </p>
              </div>

              <div>
                <span className="label">Tags</span>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {selectedLead.tags?.length
                    ? selectedLead.tags.map((t, i) => <span key={i} className="chip">{t}</span>)
                    : <span className="text-[13px] text-ink-soft">No tags yet.</span>}
                </div>
              </div>
            </div>

            <div className="modal-foot">
              <button
                onClick={() => navigate('/inbox', { state: { leadId: selectedLead.id } })}
                className="btn btn-primary"
              >
                <MessageSquare size={15} /> Open conversation
              </button>
              <button onClick={() => setSelectedLead(null)} className="btn">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leads;
