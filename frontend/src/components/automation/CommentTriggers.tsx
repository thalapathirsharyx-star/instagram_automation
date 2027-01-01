import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Globe,
  MessageCircle,
  MessageSquare,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Send,
  Trash2,
} from 'lucide-react';
import api, { isRequestCanceled } from '../../lib/axios';
import { useToast } from '../../context/ToastContext';
import { ConfirmModal } from '../ConfirmModal';
import { Pagination } from '../Pagination';
import { Skeleton } from '../Skeleton';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import type { PaginationMeta } from '../../models/crm.models';
import {
  commentTriggerErrorText,
  fromApiCommentTrigger,
  type CommentTrigger,
  type CommentTriggerRow,
} from '../../lib/commentTriggers';

type StatusFilter = 'all' | 'active' | 'paused';

interface CommentTriggersProps {
  autoReplyEnabled?: boolean;
  onOpenRouting?: () => void;
}

const CommentTriggers: React.FC<CommentTriggersProps> = ({
  autoReplyEnabled = true,
  onOpenRouting,
}) => {
  const { toast } = useToast();

  const [triggers, setTriggers] = useState<CommentTrigger[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });
  const [summary, setSummary] = useState<{ all: number; active: number; paused: number }>({
    all: 0,
    active: 0,
    paused: 0,
  });
  const [limit, setLimit] = useState<number | null>(null);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebouncedValue(searchQuery, 300);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [pendingToggles, setPendingToggles] = useState<Set<string>>(new Set());
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadTriggers = useCallback(
    async (signal?: AbortSignal) => {
      setLoadState('loading');
      try {
        const res = await api.get('/Instagram/CommentTriggers', {
          params: {
            page,
            limit: pageSize,
            status: statusFilter,
            ...(debouncedSearch.trim() ? { search: debouncedSearch.trim() } : {}),
          },
          signal,
        });
        if (!res.data?.Success || !Array.isArray(res.data.Data)) throw new Error('Unexpected response');
        setTriggers((res.data.Data as CommentTriggerRow[]).map(fromApiCommentTrigger));
        setLimit(typeof res.data.Limit === 'number' ? res.data.Limit : null);
        if (res.data.Pagination) {
          setPagination(res.data.Pagination);
        }
        if (res.data.Summary) {
          setSummary(res.data.Summary);
        }
        setLoadState('ready');
      } catch (err) {
        if (!isRequestCanceled(err)) {
          setLoadState('error');
        }
      }
    },
    [page, pageSize, statusFilter, debouncedSearch],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadTriggers(controller.signal);
    return () => controller.abort();
  }, [loadTriggers]);

  const statusCounts = summary;
  const visibleTriggers = triggers;

  const toggle = async (id: string) => {
    if (pendingToggles.has(id)) return;
    setPendingToggles((prev) => new Set(prev).add(id));
    // Optimistic: flip now, roll back if the server refuses.
    setTriggers((prev) => prev.map((t) => (t.id === id ? { ...t, isActive: !t.isActive } : t)));
    try {
      const res = await api.post(`/Instagram/CommentTriggers/${id}/toggle`);
      const isActive = !!res.data?.Data?.is_active;
      setTriggers((prev) => prev.map((t) => (t.id === id ? { ...t, isActive } : t)));
    } catch (err) {
      setTriggers((prev) => prev.map((t) => (t.id === id ? { ...t, isActive: !t.isActive } : t)));
      toast.error(commentTriggerErrorText(err, 'Could not change the trigger. Try again.'));
    } finally {
      setPendingToggles((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const remove = async () => {
    const id = confirmDeleteId;
    if (!id) return;
    setIsDeleting(true);
    try {
      await api.delete(`/Instagram/CommentTriggers/${id}`);
      setTriggers((prev) => prev.filter((t) => t.id !== id));
      toast.success('Trigger deleted');
    } catch (err) {
      toast.error(commentTriggerErrorText(err, 'Could not delete the trigger. Try again.'));
    } finally {
      setIsDeleting(false);
      setConfirmDeleteId(null);
    }
  };

  const toggleExpanded = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const deleting = triggers.find((t) => t.id === confirmDeleteId);
  const showQuota = limit !== null && limit < 1000 && loadState === 'ready';

  return (
    <div className="space-y-4">
      {!autoReplyEnabled && (
        <div className="notice notice-warn py-2.5 px-4" role="status">
          <div className="flex items-center gap-2.5">
            <AlertCircle size={16} className="shrink-0" />
            <p className="notice-body m-0">
              Global automatic replies are paused, so active comment triggers will not fire until re-enabled.
            </p>
          </div>
          {onOpenRouting && (
            <button type="button" onClick={onOpenRouting} className="btn btn-sm shrink-0">
              Open Routing &amp; Hours
            </button>
          )}
        </div>
      )}

      <section className="surface overflow-hidden" aria-labelledby="trigger-list-title">
        <div className="surface-head flex-wrap gap-3">
          <div className="min-w-0">
            <h2 id="trigger-list-title">
              <span className="icon-tile is-sm is-neutral">
                <MessageSquare size={16} />
              </span>
              Comment triggers
              {loadState === 'ready' && (
                <span className="chip tabular">{summary.all}</span>
              )}
            </h2>
            <p>Click any trigger to edit its post scope, keywords, or automated reply.</p>
          </div>

          {showQuota && (
            <span className="chip tabular text-[12px]">
              {summary.all} / {limit} used
            </span>
          )}
        </div>

        {(summary.all > 0 || debouncedSearch || statusFilter !== 'all') && (
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-hairline bg-porcelain/50 px-5 py-2.5">
            <div className="field-icon w-full sm:w-64">
              <Search size={14} />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Filter keyword, post, or reply…"
                aria-label="Filter comment triggers"
                className="field py-1.5 text-[13px]"
              />
            </div>

            <div className="segmented w-full sm:w-auto" role="group" aria-label="Filter triggers by status">
              {(
                [
                  { id: 'all', label: 'All', count: statusCounts.all },
                  { id: 'active', label: 'Active', count: statusCounts.active },
                  { id: 'paused', label: 'Paused', count: statusCounts.paused },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={statusFilter === item.id}
                  onClick={() => {
                    setStatusFilter(item.id);
                    setPage(1);
                  }}
                >
                  <span>{item.label}</span>
                  <span className="tabular text-[11px] opacity-75">{item.count}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {loadState === 'loading' && (
          <div role="status" className="divide-y divide-hairline">
            <span className="sr-only">Loading triggers</span>
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center justify-between gap-4 px-5 py-4" aria-hidden="true">
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-44 rounded-full" />
                  <Skeleton className="h-3.5" style={{ width: `${65 - i * 10}%` }} />
                </div>
                <Skeleton className="h-6 w-24 rounded-full" />
              </div>
            ))}
          </div>
        )}

        {loadState === 'error' && (
          <div className="surface-body">
            <div className="notice notice-stop" role="alert">
              <div className="flex items-start gap-3">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <div>
                  <p className="notice-title">Couldn&apos;t load your triggers</p>
                  <p className="notice-body">Your triggers are safe; this page just couldn&apos;t reach the server.</p>
                </div>
              </div>
              <button type="button" onClick={() => void loadTriggers()} className="btn btn-sm">
                <RefreshCw size={14} /> Retry
              </button>
            </div>
          </div>
        )}

        {loadState === 'ready' && summary.all === 0 && !debouncedSearch && statusFilter === 'all' && (
          <div className="empty py-12">
            <span className="empty-mark"><MessageSquare /></span>
            <p className="empty-title">No comment triggers yet</p>
            <p className="empty-body">Create a trigger so matching comments automatically receive a private DM.</p>
            <Link
              to="/automation/triggers/new"
              state={{ limit, triggerCount: 0 }}
              className="btn btn-primary mt-3"
            >
              <Plus size={15} /> New Comment Trigger
            </Link>
          </div>
        )}

        {loadState === 'ready' && (summary.all > 0 || debouncedSearch || statusFilter !== 'all') && visibleTriggers.length === 0 && (
          <div className="empty py-10">
            <span className="empty-mark"><Search /></span>
            <p className="empty-title">No matching triggers</p>
            <p className="empty-body">Try a different keyword or switch the status filter.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
                setPage(1);
              }}
              className="btn btn-sm mt-2"
            >
              Clear filters
            </button>
          </div>
        )}

        {loadState === 'ready' && visibleTriggers.length > 0 && (
          <>
          <ul className="divide-y divide-hairline">
            {visibleTriggers.map((t, idx) => {
              const isOpen = expanded.has(t.id);
              const isLong = t.replyMessage.length > 140 || t.replyMessage.includes('\n');
              const editState = { trigger: t, limit, triggerCount: summary.all };
              const sNo = (pagination.page - 1) * pagination.limit + idx + 1;

              return (
                <li key={t.id} className="px-5 py-4 transition-colors hover:bg-porcelain/45">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <Link
                      to={`/automation/triggers/${t.id}`}
                      state={editState}
                      className="group min-w-0 flex-1 rounded-xl text-left outline-none focus-visible:ring-2 focus-visible:ring-ink/40"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[12px] font-semibold tabular-nums text-ink-faint">#{sNo}</span>
                        {t.keyword.split(',').map((k) => k.trim()).filter(Boolean).map((k) => (
                          <span key={k} className="chip chip-accent font-semibold">{k}</span>
                        ))}
                        <span className="inline-flex max-w-[260px] items-center gap-1 truncate rounded-full border border-hairline bg-porcelain px-2.5 py-0.5 text-[12px] text-ink-soft">
                          <Globe size={11.5} className="shrink-0 text-ink-faint" aria-hidden="true" />
                          <span className="truncate">{t.mediaId ? t.postTitle : 'All posts & reels'}</span>
                        </span>
                      </div>

                      <div className="inset-panel mt-2.5 space-y-1.5 px-3.5 py-2.5 transition-colors group-hover:bg-porcelain-deep/70">
                        <div className="flex items-start gap-2 text-[13.5px] text-ink">
                          <Send size={13.5} className="mt-1 shrink-0 text-ink-faint" aria-hidden="true" />
                          <p className={`min-w-0 flex-1 whitespace-pre-wrap break-words ${isOpen ? '' : 'line-clamp-2'}`}>
                            {t.replyMessage}
                          </p>
                        </div>

                        {t.publicReply && (
                          <div className="flex items-start gap-2 border-t border-hairline/70 pt-1.5 text-[12.5px] text-ink-soft">
                            <MessageCircle size={13} className="mt-0.5 shrink-0 text-ink-faint" aria-hidden="true" />
                            <span className="min-w-0 break-words">
                              <strong className="font-medium text-ink">Public reply:</strong> {t.publicReply}
                            </span>
                          </div>
                        )}
                      </div>
                    </Link>

                    <div className="flex shrink-0 items-center gap-2 self-end sm:self-start">
                      <span className={`chip chip-dot ${t.isActive ? 'chip-go' : ''}`}>
                        {t.isActive ? 'Active' : 'Paused'}
                      </span>
                      <input
                        type="checkbox"
                        role="switch"
                        className="switch"
                        checked={t.isActive}
                        disabled={pendingToggles.has(t.id)}
                        onChange={() => toggle(t.id)}
                        aria-label={`Trigger ${t.keyword} ${t.isActive ? 'on' : 'off'}`}
                      />
                      <Link
                        to={`/automation/triggers/${t.id}`}
                        state={editState}
                        className="btn btn-ghost btn-icon btn-sm"
                        aria-label={`Edit trigger ${t.keyword}`}
                        title="Edit trigger"
                      >
                        <Pencil size={15} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(t.id)}
                        className="btn btn-ghost btn-icon btn-sm is-danger"
                        aria-label={`Delete trigger ${t.keyword}`}
                        title="Delete trigger"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  {isLong && (
                    <div className="mt-1.5 pl-1">
                      <button
                        type="button"
                        className="text-[12px] font-semibold text-viridian hover:underline"
                        onClick={() => toggleExpanded(t.id)}
                        aria-expanded={isOpen}
                      >
                        {isOpen ? 'Show less' : 'Show full message'}
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <Pagination
            page={pagination.page}
            limit={pagination.limit}
            total={pagination.total}
            totalPages={pagination.totalPages}
            itemLabel="triggers"
            onPageChange={setPage}
            onLimitChange={(nextLimit) => {
              setPageSize(nextLimit);
              setPage(1);
            }}
          />
          </>
        )}
      </section>

      <ConfirmModal
        isOpen={confirmDeleteId !== null}
        title="Delete trigger"
        message={deleting ? `Comments with "${deleting.keyword}" will stop getting a DM. This can't be undone.` : 'This can\'t be undone.'}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
        isLoading={isDeleting}
        onConfirm={remove}
        onCancel={() => setConfirmDeleteId(null)}
      />
    </div>
  );
};

export default CommentTriggers;
