import { Table } from '@/shared/components/ui/table';
import { VEHICLE_COLUMNS } from '../inventory.constants';
import type { InventoryTableProps } from '../inventory.types';
import { InventoryRow } from './inventory-row';

/** Scrolls sideways on narrow screens; the header stays while the rows scroll. A row opens its page. */
export function InventoryTable({ vehicles, sort, onSort, onOpen }: InventoryTableProps) {
  return (
    <Table headers={VEHICLE_COLUMNS} sort={sort} onSort={onSort} isFlush>
      {vehicles.map((vehicle) => (
        <InventoryRow key={vehicle.id} vehicle={vehicle} onOpen={() => onOpen(vehicle)} />
      ))}
    </Table>
  );
}
