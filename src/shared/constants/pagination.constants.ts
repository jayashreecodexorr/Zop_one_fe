/** Choices of "Rows per page"; the backend gives at most 100 rows a page. */
export const PAGE_SIZES = ['10', '25', '50', '100'] as const;

/** Rows a list shows first, on every page. */
export const DEFAULT_PAGE_SIZE = 100;
