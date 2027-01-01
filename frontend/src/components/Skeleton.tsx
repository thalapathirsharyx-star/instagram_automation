import React from 'react';

/**
 * Loading placeholders shaped like the content they stand in for, so a page
 * keeps its layout while data arrives instead of flashing an empty state.
 * The shimmer stops for people who ask for reduced motion (index.css).
 * Every placeholder is hidden from assistive tech; the container announces
 * "Loading" once through role="status".
 */
export const Skeleton: React.FC<{ className?: string; style?: React.CSSProperties }> = ({ className = '', style }) => (
  <span className={`skeleton ${className}`} style={style} aria-hidden="true" />
);

const Loading: React.FC<{ label: string; className?: string; children: React.ReactNode }> = ({ label, className = '', children }) => (
  <div role="status" aria-live="polite" className={className}>
    <span className="sr-only">{label}</span>
    {children}
  </div>
);

/** Rows of a conversation list: avatar, name, handle, time. */
export const ThreadListSkeleton: React.FC<{ rows?: number }> = ({ rows = 6 }) => (
  <Loading label="Loading conversations">
    {Array.from({ length: rows }, (_, i) => (
      <div key={i} className="flex items-center gap-3 border-b border-hairline px-3.5 py-3.5">
        <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-3.5" style={{ width: `${55 + ((i * 17) % 30)}%` }} />
          <Skeleton className="h-3 w-2/5" />
        </div>
        <Skeleton className="h-3 w-10 self-start" />
      </div>
    ))}
  </Loading>
);

/** A conversation thread: alternating incoming and outgoing bubbles. */
export const ChatSkeleton: React.FC = () => (
  <Loading label="Loading messages" className="flex flex-col gap-5">
    {[['in', 52], ['out', 38], ['in', 64], ['out', 58], ['in', 30]].map(([side, w], i) => (
      <div key={i} className={`flex flex-col gap-1.5 ${side === 'out' ? 'items-end' : 'items-start'}`}>
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-11 rounded-[18px]" style={{ width: `${w}%` }} />
      </div>
    ))}
  </Loading>
);

/** Table body rows; optionally includes a leading S.No column before the avatar column. */
export const TableRowsSkeleton: React.FC<{
  cols: number;
  rows?: number;
  hasIndexCol?: boolean;
}> = ({ cols, rows = 6, hasIndexCol = false }) => {
  const primaryCol = hasIndexCol ? 1 : 0;
  return (
    <>
      {Array.from({ length: rows }, (_, r) => (
        <tr key={r} aria-hidden="true">
          {Array.from({ length: cols }, (_, c) => (
            <td key={c}>
              {hasIndexCol && c === 0 ? (
                <Skeleton className="h-3.5 w-6" />
              ) : c === primaryCol ? (
                <div className="flex items-center gap-3">
                  <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3.5 w-3/5" />
                    <Skeleton className="h-3 w-2/5" />
                  </div>
                </div>
              ) : (
                <Skeleton className="h-3.5" style={{ width: `${40 + ((r + c) * 13) % 45}%` }} />
              )}
            </td>
          ))}
        </tr>
      ))}
    </>
  );
};

/** A grid of content cards (knowledge items and similar). */
export const CardGridSkeleton: React.FC<{ cards?: number; className?: string }> = ({ cards = 6, className = '' }) => (
  <Loading label="Loading" className={`grid gap-5 sm:grid-cols-2 xl:grid-cols-3 ${className}`}>
    {Array.from({ length: cards }, (_, i) => (
      <div key={i} className="surface space-y-3 p-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-9 w-9 rounded-xl" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
        <div className="flex items-center justify-between pt-3">
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-4 w-12" />
        </div>
      </div>
    ))}
  </Loading>
);

/** The dashboard: page header, four stat cards, a chart and a side card, a table. */
export const DashboardSkeleton: React.FC = () => (
  <Loading label="Loading your workspace" className="page">
    <div className="page-head">
      <div className="space-y-3">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
    </div>
    <div className="metric-grid mb-6">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="surface flex items-center gap-4 p-5">
          <Skeleton className="h-14 w-14 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2.5">
            <Skeleton className="h-3 w-3/5" />
            <Skeleton className="h-6 w-2/5" />
            <Skeleton className="h-3 w-4/5" />
          </div>
        </div>
      ))}
    </div>
    <div className="mb-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
      <div className="surface h-[290px] space-y-4 p-6 lg:col-span-2">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-[200px] w-full rounded-xl" />
      </div>
      <div className="surface flex h-[290px] flex-col items-center justify-center gap-5 p-6">
        <Skeleton className="h-28 w-28 rounded-full" />
        <div className="w-full space-y-2.5">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-4/5" />
          <Skeleton className="h-3 w-3/5" />
        </div>
      </div>
    </div>
    <div className="surface p-6">
      <Skeleton className="mb-5 h-4 w-44" />
      <div className="space-y-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
            <Skeleton className="h-3.5 flex-1" />
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  </Loading>
);

/** Reusable row of KPI metric cards (defaults to 4). */
export const MetricGridSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => (
  <Loading label="Loading summary metrics" className="metric-grid">
    {Array.from({ length: count }, (_, i) => (
      <div key={i} className="surface space-y-3 p-5">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-8 rounded-lg" />
          <Skeleton className="h-4 w-14 rounded-full" />
        </div>
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-7 w-28" />
      </div>
    ))}
  </Loading>
);

/** Feed/activity list items (broadcasts, activity log, change history). */
export const ListRowsSkeleton: React.FC<{ rows?: number }> = ({ rows = 6 }) => (
  <Loading label="Loading items" className="divide-y divide-hairline">
    {Array.from({ length: rows }, (_, i) => (
      <div key={i} className="flex items-start gap-4 px-5 py-4">
        <Skeleton className="h-9 w-9 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-center justify-between gap-4">
            <Skeleton className="h-4 w-48 max-w-[60%]" />
            <Skeleton className="h-3 w-20" />
          </div>
          <Skeleton className="h-3.5 w-4/5" />
        </div>
      </div>
    ))}
  </Loading>
);

/** Super Admin Overview: page header, 4 KPI cards, chart + top consumers list. */
export const SuperAdminDashboardSkeleton: React.FC = () => (
  <Loading label="Loading platform metrics" className="page">
    <div className="page-head">
      <div className="space-y-2.5">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      <Skeleton className="h-6 w-36 rounded-full" />
    </div>
    <div className="stack">
      <MetricGridSkeleton count={4} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="surface h-[360px] space-y-4 p-6 lg:col-span-2">
          <Skeleton className="h-4 w-44" />
          <Skeleton className="h-[260px] w-full rounded-xl" />
        </div>
        <div className="surface space-y-4 p-6">
          <Skeleton className="h-4 w-36" />
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="flex items-center justify-between gap-3 py-1.5">
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3.5 w-32" />
                <Skeleton className="h-3 w-40" />
              </div>
              <Skeleton className="h-4 w-14" />
            </div>
          ))}
        </div>
      </div>
    </div>
  </Loading>
);

/** Super Admin Revenue page: KPIs + distribution/breakdown + active subscribers grid. */
export const RevenuePageSkeleton: React.FC = () => (
  <Loading label="Loading revenue analytics" className="page">
    <div className="page-head">
      <div className="space-y-2.5">
        <Skeleton className="h-8 w-36" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <Skeleton className="h-9 w-28 rounded-lg" />
    </div>
    <div className="stack">
      <MetricGridSkeleton count={4} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="surface space-y-4 p-6">
          <Skeleton className="h-5 w-36" />
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-2 w-full rounded-full" />
            </div>
          ))}
        </div>
        <div className="surface space-y-4 p-6">
          <Skeleton className="h-5 w-36" />
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="flex items-center justify-between py-2">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-4 w-24" />
            </div>
          ))}
        </div>
      </div>
      <CardGridSkeleton cards={3} />
    </div>
  </Loading>
);

/** Split 2/3 form + 1/3 sidebar skeleton (AI Persona, LLM Keys, Integrations). */
export const DetailPageSkeleton: React.FC<{ withMetrics?: boolean }> = ({ withMetrics = false }) => (
  <Loading label="Loading configuration" className="page">
    <div className="page-head">
      <div className="space-y-2.5">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <Skeleton className="h-9 w-36 rounded-lg" />
    </div>
    {withMetrics && (
      <div className="mb-6">
        <MetricGridSkeleton count={3} />
      </div>
    )}
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="surface space-y-4 p-6 lg:col-span-2">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-44 w-full rounded-xl" />
        <Skeleton className="h-10 w-full rounded-lg" />
      </div>
      <div className="surface space-y-3 p-5">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-16 w-full rounded-xl" />
      </div>
    </div>
  </Loading>
);

/** Comments Manager post rail + comment feed skeleton. */
export const CommentsMediaSkeleton: React.FC<{ rows?: number }> = ({ rows = 6 }) => (
  <Loading label="Loading Instagram posts" className="space-y-2 p-3">
    {Array.from({ length: rows }, (_, i) => (
      <div key={i} className="flex items-center gap-3 rounded-xl p-2">
        <Skeleton className="h-12 w-12 shrink-0 rounded-lg" />
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-3.5 w-4/5" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
    ))}
  </Loading>
);

export const CommentsFeedSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <Loading label="Loading comments" className="space-y-4 p-5">
    {Array.from({ length: rows }, (_, i) => (
      <div key={i} className="space-y-2 rounded-xl border border-hairline p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Skeleton className="h-7 w-7 rounded-full" />
            <Skeleton className="h-3.5 w-28" />
          </div>
          <Skeleton className="h-3 w-16" />
        </div>
        <Skeleton className="h-3.5 w-5/6" />
        <Skeleton className="h-3.5 w-2/3" />
      </div>
    ))}
  </Loading>
);
