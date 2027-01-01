export interface PaginationQueryInput {
  page?: string | number;
  limit?: string | number;
  paginated?: string | boolean;
  search?: string;
  sortBy?: string;
  sortOrder?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ParsedPagination<TSort extends string = string> {
  isPaginated: boolean;
  page: number;
  limit: number;
  skip: number;
  search: string;
  sortBy: TSort;
  sortOrder: 'ASC' | 'DESC';
}

export function shouldPaginateQuery(query?: PaginationQueryInput): boolean {
  if (!query) return false;
  return (
    query.page !== undefined ||
    query.limit !== undefined ||
    query.paginated === true ||
    query.paginated === 'true'
  );
}

export function parsePaginationQuery<TSort extends string>(
  query: PaginationQueryInput | undefined,
  options: {
    defaultLimit?: number;
    maxLimit?: number;
    allowedSortFields: readonly TSort[];
    defaultSortBy: TSort;
    defaultSortOrder?: 'ASC' | 'DESC';
  },
): ParsedPagination<TSort> {
  const defaultLimit = options.defaultLimit ?? 10;
  const maxLimit = options.maxLimit ?? 100;

  const rawPage = Number(query?.page);
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;

  const rawLimit = Number(query?.limit);
  const limit =
    Number.isFinite(rawLimit) && rawLimit >= 1
      ? Math.min(Math.floor(rawLimit), maxLimit)
      : defaultLimit;

  const search = typeof query?.search === 'string' ? query.search.trim().slice(0, 120) : '';

  const candidateSort = typeof query?.sortBy === 'string' ? (query.sortBy as TSort) : options.defaultSortBy;
  const sortBy = options.allowedSortFields.includes(candidateSort)
    ? candidateSort
    : options.defaultSortBy;

  const rawOrder = typeof query?.sortOrder === 'string' ? query.sortOrder.toUpperCase() : '';
  const sortOrder: 'ASC' | 'DESC' =
    rawOrder === 'ASC' || rawOrder === 'DESC'
      ? rawOrder
      : (options.defaultSortOrder ?? 'DESC');

  return {
    isPaginated: shouldPaginateQuery(query),
    page,
    limit,
    skip: (page - 1) * limit,
    search,
    sortBy,
    sortOrder,
  };
}

export function buildPaginationMeta(page: number, limit: number, total: number): PaginationMeta {
  const safeTotal = Math.max(0, total);
  const safeLimit = Math.max(1, limit);
  const totalPages = Math.max(1, Math.ceil(safeTotal / safeLimit));
  const safePage = Math.max(1, Math.floor(page));
  return {
    page: safePage,
    limit: safeLimit,
    total: safeTotal,
    totalPages,
    hasNextPage: safePage < totalPages,
    hasPrevPage: safePage > 1,
  };
}
