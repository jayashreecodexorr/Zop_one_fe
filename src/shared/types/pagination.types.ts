/** Where a list response is; the backend sends it with every list. */
export interface PageInfo {
  /** Starts at 1. */
  page: number;
  limit: number;
  /** Number of items on all pages. */
  total: number;
  /** 0 when the list is empty. */
  total_pages: number;
}

export interface PaginatedList<T> extends PageInfo {
  items: T[];
}

export interface PageArgs {
  /** Starts at 1. */
  page: number;
  /** 20 when it is not sent; at most 100. */
  limit: number;
}
