import type { Tone } from '@/shared/types/common.types';
import { AGING_DAYS, INVENTORY_TEXT, OLD_DAYS } from './inventory.constants';
import type { InventorySummary, SummaryItem, Vehicle } from './inventory.types';

/** For example "2024 Honda Civic EX". */
export const vehicleName = ({ year, make, model, trim }: Vehicle): string =>
  [year, make, model, trim].filter(Boolean).join(' ');

/** The cover photo; undefined when the vehicle has none. */
export const coverOf = ({ photo_count: count, image_url: url, photos }: Vehicle) =>
  count === 0 ? undefined : url || photos?.[0];

export const photoCountOf = (vehicle: Vehicle): number =>
  vehicle.photo_count ?? (vehicle.photos?.length || (vehicle.image_url ? 1 : 0));

/** Green below 60 days, orange to 89, red from 90. */
export const daysTone = (days: number): Tone => {
  if (days >= OLD_DAYS) return 'danger';
  return days >= AGING_DAYS ? 'warning' : 'success';
};

/** The six numbers of the summary card. */
export const summaryItems = (summary: InventorySummary): SummaryItem[] => [
  { key: 'total', label: INVENTORY_TEXT.TOTAL, value: summary.total },
  { key: 'in_stock', label: INVENTORY_TEXT.IN_STOCK, value: summary.in_stock },
  { key: 'in_transit', label: INVENTORY_TEXT.IN_TRANSIT, value: summary.in_transit },
  { key: 'sold', label: INVENTORY_TEXT.SOLD_NOT_DELIVERED, value: summary.sold_not_delivered },
  { key: 'over60', label: INVENTORY_TEXT.OVER_60, value: summary.over60 },
  { key: 'over90', label: INVENTORY_TEXT.OVER_90, value: summary.over90 },
];

const ORDER_KEY = 'inventory-order';

/** The rows the user saw, so ‹ › on the vehicle page walk the same list. */
export const saveVehicleOrder = (ids: readonly string[]): void =>
  sessionStorage.setItem(ORDER_KEY, ids.join(','));

export const readVehicleOrder = (): string => sessionStorage.getItem(ORDER_KEY) ?? '';

/** The order changes only on the list page, never while the vehicle page is open. */
export const subscribeNothing = (): (() => void) => () => undefined;
