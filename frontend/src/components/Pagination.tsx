import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface PaginationProps {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  pageSizeOptions?: readonly number[];
  itemLabel?: string;
  disabled?: boolean;
  className?: string;
}

type PageToken = number | 'ellipsis-left' | 'ellipsis-right';

function buildPageTokens(current: number, totalPages: number): PageToken[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const tokens: PageToken[] = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(totalPages - 1, current + 1);

  if (left > 2) tokens.push('ellipsis-left');
  for (let p = left; p <= right; p += 1) {
    tokens.push(p);
  }
  if (right < totalPages - 1) tokens.push('ellipsis-right');
  tokens.push(totalPages);

  return tokens;
}

export const Pagination: React.FC<PaginationProps> = ({
  page,
  limit,
  total,
  totalPages,
  onPageChange,
  onLimitChange,
  pageSizeOptions = [10, 20, 50],
  itemLabel = 'items',
  disabled = false,
  className = '',
}) => {
  const safeTotal = Math.max(0, total);
  const safeTotalPages = Math.max(1, totalPages);
  const safePage = Math.min(Math.max(1, page), safeTotalPages);
  const start = safeTotal === 0 ? 0 : (safePage - 1) * limit + 1;
  const end = Math.min(safePage * limit, safeTotal);
  const tokens = buildPageTokens(safePage, safeTotalPages);

  return (
    <nav
      className={`surface-foot flex-wrap gap-3 ${className}`.trim()}
      aria-label="Pagination"
    >
      <div className="flex flex-wrap items-center gap-3 text-[13px] text-ink-soft">
        <p className="m-0">
          Showing <span className="font-medium tabular-nums text-ink">{start.toLocaleString()}</span>–
          <span className="font-medium tabular-nums text-ink">{end.toLocaleString()}</span> of{' '}
          <span className="font-medium tabular-nums text-ink">{safeTotal.toLocaleString()}</span> {itemLabel}
        </p>

        {onLimitChange && (
          <label className="inline-flex items-center gap-1.5 text-[12.5px] text-ink-soft">
            <span>Rows:</span>
            <select
              value={limit}
              disabled={disabled}
              aria-label={`Rows per page for ${itemLabel}`}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              className="field h-8 w-auto min-w-[68px] py-1 pl-2.5 pr-7 text-[12.5px]"
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, safePage - 1))}
          disabled={disabled || safePage <= 1}
          className="btn btn-ghost btn-icon btn-sm"
          aria-label="Previous page"
        >
          <ChevronLeft size={16} />
        </button>

        {tokens.map((token) =>
          typeof token === 'number' ? (
            <button
              key={token}
              type="button"
              disabled={disabled}
              onClick={() => onPageChange(token)}
              aria-current={safePage === token ? 'page' : undefined}
              className={`btn btn-icon btn-sm tabular-nums ${
                safePage === token ? 'btn-primary' : 'btn-ghost'
              }`}
            >
              {token}
            </button>
          ) : (
            <span
              key={token}
              aria-hidden="true"
              className="px-1.5 text-[12px] text-ink-faint select-none"
            >
              …
            </span>
          ),
        )}

        <button
          type="button"
          onClick={() => onPageChange(Math.min(safeTotalPages, safePage + 1))}
          disabled={disabled || safePage >= safeTotalPages}
          className="btn btn-ghost btn-icon btn-sm"
          aria-label="Next page"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </nav>
  );
};

export default Pagination;
