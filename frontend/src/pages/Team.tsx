import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpDown, Search, Trash2, UserPlus, Users } from 'lucide-react';
import { getTeamMembers, removeTeamMember } from '../api/team.api';
import { isRequestCanceled } from '../lib/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ConfirmModal } from '../components/ConfirmModal';
import { Pagination } from '../components/Pagination';
import { RetryNotice } from '../components/RetryNotice';
import { TableRowsSkeleton } from '../components/Skeleton';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { teamSeatsFor } from '../lib/planLimits';
import type { PaginationMeta } from '../models/crm.models';

interface TeamMemberItem {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  status: boolean;
  created_on?: string;
  role?: string;
}

type SortBy = 'created_on' | 'first_name' | 'email';

const DEFAULT_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
};

const Team: React.FC = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [members, setMembers] = useState<TeamMemberItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>(DEFAULT_PAGINATION);
  const [totalMembers, setTotalMembers] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebouncedValue(searchTerm, 300);
  const [roleFilter, setRoleFilter] = useState<'all' | 'CLIENT_ADMIN' | 'AGENT'>('all');
  const [sortBy, setSortBy] = useState<SortBy>('created_on');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('DESC');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [isRemoving, setIsRemoving] = useState(false);

  const plan = user?.company?.plan || 'Free';
  const seats = teamSeatsFor(plan);
  const seatsFull = !isLoading && totalMembers >= seats;

  const fetchMembers = useCallback(
    async (signal?: AbortSignal) => {
      try {
        setIsLoading(true);
        setLoadError(null);
        const res = await getTeamMembers(
          {
            page,
            limit,
            search: debouncedSearch,
            role: roleFilter,
            sortBy,
            sortOrder,
          },
          signal,
        );
        const list = Array.isArray(res?.Data) ? res.Data : Array.isArray(res) ? res : [];
        setMembers(list);
        setPagination(res?.Pagination ?? { ...DEFAULT_PAGINATION, page, limit, total: list.length });
        setTotalMembers(res?.Summary?.totalMembers ?? res?.Pagination?.total ?? list.length);
      } catch (err) {
        if (!isRequestCanceled(err)) {
          console.error('Failed to fetch team members', err);
          setLoadError('Unable to load workspace members. Check your connection and retry.');
        }
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    [page, limit, debouncedSearch, roleFilter, sortBy, sortOrder],
  );

  useEffect(() => {
    const controller = new AbortController();
    void fetchMembers(controller.signal);
    return () => controller.abort();
  }, [fetchMembers]);

  const handleRemove = async () => {
    if (!confirmRemoveId) return;
    try {
      setIsRemoving(true);
      const res = await removeTeamMember(confirmRemoveId);
      if (res.Success || res.Type === 'Success' || res.Type === 'S') {
        toast.success('Member removed', 'The team member has been successfully removed.');
        void fetchMembers();
      } else {
        toast.error('Removal failed', res.Message || 'Could not remove team member.');
      }
    } catch (err: unknown) {
      console.error('Failed to remove member', err);
      const msg = (err as { response?: { data?: { Message?: string } } })?.response?.data?.Message;
      toast.error('Removal failed', msg || 'An unexpected error occurred.');
    } finally {
      setIsRemoving(false);
      setConfirmRemoveId(null);
    }
  };

  const handleSort = (column: SortBy) => {
    setPage(1);
    if (sortBy === column) {
      setSortOrder((prev) => (prev === 'ASC' ? 'DESC' : 'ASC'));
    } else {
      setSortBy(column);
      setSortOrder(column === 'created_on' ? 'DESC' : 'ASC');
    }
  };

  const hasFilters = Boolean(debouncedSearch || roleFilter !== 'all');

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Team</h1>
          <p className="page-sub">Manage access and permissions for your workspace.</p>
        </div>
        {seatsFull ? (
          <Link to="/billing" className="btn">
            Upgrade for more seats
          </Link>
        ) : (
          <Link to="/team/add" className="btn btn-primary">
            <UserPlus size={16} /> Add team member
          </Link>
        )}
      </div>

      {loadError && (
        <RetryNotice
          title="Could not load team members"
          message={loadError}
          isRetrying={isLoading}
          onRetry={() => void fetchMembers()}
          className="mb-4"
        />
      )}

      <section className="surface overflow-hidden">
        <div className="surface-head flex-wrap gap-3">
          <h2>
            <span className="icon-tile is-sm is-neutral"><Users size={16} /></span>
            Current members
            {!isLoading && <span className="chip tabular-nums">{totalMembers}</span>}
          </h2>

          <div className="flex flex-wrap items-center gap-3">
            {!isLoading && (
              <div className="flex items-center gap-3 text-[13px] text-ink-soft">
                <span className="tabular whitespace-nowrap">
                  <span className="font-semibold text-ink">{Math.min(totalMembers, seats)}</span> of {seats}{' '}
                  {seats === 1 ? 'seat' : 'seats'} on {plan}
                </span>
                <span
                  className="meter hidden w-24 sm:block"
                  role="progressbar"
                  aria-label="Seats used"
                  aria-valuenow={totalMembers}
                  aria-valuemin={0}
                  aria-valuemax={seats}
                >
                  <span style={{ width: `${Math.min((totalMembers / Math.max(seats, 1)) * 100, 100)}%` }} />
                </span>
              </div>
            )}

            <div className="field-icon w-full sm:w-52">
              <Search size={14} />
              <input
                type="search"
                placeholder="Search member…"
                aria-label="Search team members"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                className="field py-1.5 text-[13px]"
              />
            </div>

            <select
              aria-label="Filter by role"
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value as 'all' | 'CLIENT_ADMIN' | 'AGENT');
                setPage(1);
              }}
              className="field w-auto min-w-[125px] py-1.5 text-[13px]"
            >
              <option value="all">All roles</option>
              <option value="CLIENT_ADMIN">Client Admin</option>
              <option value="AGENT">Agent</option>
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table is-stacked" aria-busy={isLoading || undefined}>
            <thead>
              <tr>
                <th className="w-14 is-stacked-hide">S.No</th>
                <th>
                  <button
                    type="button"
                    onClick={() => handleSort('first_name')}
                    className="inline-flex items-center gap-1 font-inherit hover:text-ink"
                  >
                    Member <ArrowUpDown size={11} />
                  </button>
                </th>
                <th>
                  <button
                    type="button"
                    onClick={() => handleSort('email')}
                    className="inline-flex items-center gap-1 font-inherit hover:text-ink"
                  >
                    Email <ArrowUpDown size={11} />
                  </button>
                </th>
                <th>Role</th>
                <th className="text-right"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <TableRowsSkeleton cols={5} rows={Math.min(limit, 5)} hasIndexCol />
              ) : members.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <div className="empty py-12">
                      <span className="empty-mark">{hasFilters ? <Search /> : <Users />}</span>
                      <p className="empty-title">{hasFilters ? 'No matching members' : 'No team members yet'}</p>
                      <p className="empty-body">
                        {hasFilters
                          ? 'Try clearing your search or switching role filters.'
                          : 'Add a teammate so they can reply from the inbox with you.'}
                      </p>
                      {!hasFilters && !seatsFull && (
                        <Link to="/team/add" className="btn btn-sm">Add team member</Link>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                members.map((member, idx) => {
                  const sNo = (pagination.page - 1) * pagination.limit + idx + 1;
                  return (
                    <tr key={member.id}>
                      <td className="tabular-nums text-[13px] text-ink-soft is-stacked-hide">{sNo}</td>
                      <td>
                        <div className="flex items-center gap-3">
                          <span
                            className="avatar-initial border-0 bg-[#0A0A0A] text-[#FDE351] dark:bg-[#FDE351] dark:text-[#0A0A0A]"
                            style={{ width: 32, height: 32, fontSize: 13 }}
                          >
                            {member.first_name?.[0] || 'U'}
                          </span>
                          <span className="font-medium text-ink">
                            {member.first_name} {member.last_name}
                          </span>
                        </div>
                      </td>
                      <td data-label="Email" className="text-ink-soft">{member.email}</td>
                      <td data-label="Role">
                        <span className={member.role === 'Client Admin' ? 'chip chip-accent' : 'chip'}>
                          {member.role || 'Agent'}
                        </span>
                      </td>
                      <td className="text-right is-stacked-action">
                        {member.role !== 'Client Admin' && (
                          <button
                            onClick={() => setConfirmRemoveId(member.id)}
                            className="btn btn-ghost btn-icon btn-sm is-danger"
                            aria-label={`Remove ${member.first_name || 'member'}`}
                            title="Remove member"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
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
          itemLabel="members"
          onPageChange={setPage}
          onLimitChange={(nextLimit) => {
            setLimit(nextLimit);
            setPage(1);
          }}
        />
      </section>

      <ConfirmModal
        isOpen={confirmRemoveId !== null}
        title="Remove Team Member"
        message="Are you sure you want to remove this team member? They will lose all access to this workspace immediately."
        confirmText="Remove"
        cancelText="Cancel"
        type="danger"
        isLoading={isRemoving}
        onConfirm={handleRemove}
        onCancel={() => setConfirmRemoveId(null)}
      />
    </div>
  );
};

export default Team;
