import { Pagination } from '@/shared/components/ui/pagination';
import { INVENTORY_PAGE_SIZES, INVENTORY_TEXT } from '../inventory.constants';
import type { InventoryPaginationProps } from '../inventory.types';

/** Rows per page and pages, below the list in the same card. */
export function InventoryPagination({
  list,
  isFetching,
  onPageChange,
  onLimitChange,
}: InventoryPaginationProps) {
  return (
    <div className="border-line shrink-0 border-t px-3 py-2">
      <Pagination
        list={list}
        unit={INVENTORY_TEXT.UNIT}
        isFetching={isFetching}
        onPageChange={onPageChange}
        onLimitChange={onLimitChange}
        pageSizes={INVENTORY_PAGE_SIZES}
      />
    </div>
  );
}
