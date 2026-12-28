import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PAGE_SIZES } from '../../constants/pagination.constants';
import { PAGINATION_TEXT } from '../../constants/text.constants';
import { cn } from '../../utils/cn';
import { pageNumbers } from '../../utils/page-numbers';
import { IconButton } from './icon-button';
import { Select } from './select';
import type { PaginationProps } from './ui.types';

/**
 * "Showing 1–10 of 248 leads", the page buttons and, with `onLimitChange`, "Rows per page". Stays
 * at the bottom of a fitted page.
 */
export function Pagination({
  list,
  unit,
  isFetching,
  onPageChange,
  onLimitChange,
  pageSizes = PAGE_SIZES,
}: PaginationProps) {
  const { page, limit, total } = list;
  const pageCount = Math.max(1, list.total_pages);
  const first = Math.min((page - 1) * limit + 1, total);

  return (
    <footer className="mt-auto flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs">
      <p>
        {PAGINATION_TEXT.SHOWING} {first}–{Math.min(page * limit, total)} {PAGINATION_TEXT.OF}{' '}
        {total} {unit}
      </p>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <nav
          aria-label={PAGINATION_TEXT.PAGES}
          className="border-line flex items-center gap-0.5 rounded-md border bg-white p-0.5"
        >
          <IconButton
            icon={ChevronLeft}
            label={PAGINATION_TEXT.PREVIOUS}
            iconSize={14}
            className="size-6!"
            disabled={page === 1 || isFetching}
            onClick={() => onPageChange(page - 1)}
          />
          {pageNumbers(page, pageCount).map((number, index) =>
            number === null ? (
              <span key={`gap-${index}`} className="w-5 text-center">
                …
              </span>
            ) : (
              <button
                key={number}
                type="button"
                aria-label={`${PAGINATION_TEXT.PAGE} ${number}`}
                aria-current={number === page ? 'page' : undefined}
                onClick={() => onPageChange(number)}
                className={cn(
                  'h-6 min-w-6 rounded-md px-1 font-medium transition-colors',
                  number === page ? 'bg-primary text-white' : 'hover:bg-slate-100',
                )}
              >
                {number}
              </button>
            ),
          )}
          <IconButton
            icon={ChevronRight}
            label={PAGINATION_TEXT.NEXT}
            iconSize={14}
            className="size-6!"
            disabled={page === pageCount || isFetching}
            onClick={() => onPageChange(page + 1)}
          />
        </nav>
        {onLimitChange && (
          <span className="flex items-center gap-2">
            {PAGINATION_TEXT.ROWS_PER_PAGE}
            <Select
              label={PAGINATION_TEXT.ROWS_PER_PAGE}
              options={pageSizes.map((size) => ({ value: size, label: size }))}
              value={pageSizes.find((size) => Number(size) === limit) ?? String(limit)}
              onChange={(size) => onLimitChange(Number(size))}
              className="[&>button]:h-7 [&>button]:w-16 [&>button]:text-xs"
            />
          </span>
        )}
      </div>
    </footer>
  );
}
