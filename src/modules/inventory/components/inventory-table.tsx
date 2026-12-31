import { useLeadOptions } from '@/modules/leads';
import { ListTable } from '@/modules/views';
import { VEHICLE_SORT_KEYS } from '../inventory.constants';
import type { InventoryTableProps } from '../inventory.types';
import { vehicleCellsOf } from './vehicle-cells';

/** Scrolls sideways on narrow screens; the header stays while the rows scroll. A row opens its page. */
export function InventoryTable({ vehicles, sort, onSort, onOpen }: InventoryTableProps) {
  const { labelOf } = useLeadOptions();
  return (
    <ListTable
      list="inventory"
      rows={vehicles}
      idOf={({ id }) => id}
      cells={vehicleCellsOf(labelOf, onOpen)}
      sortKeys={VEHICLE_SORT_KEYS}
      sort={sort}
      onSort={onSort}
      onRowClick={onOpen}
      isFlush
    />
  );
}
