import { http } from 'msw';
import { vehicleName, type InventorySummary, type Vehicle } from '@/modules/inventory';
import { INTEGRATIONS } from '../data/integrations.data';
import { vehicleDetailOf, withLeadCount } from '../data/inventory-detail.data';
import { INVENTORY } from '../data/vehicles.data';
import { apiUrl, failure, notFound, paginate, success } from '../mock-utils';
import type { IdParams } from '../mocks.types';

const AGING_DAYS = 60;
const OLD_DAYS = 90;

const zop = INTEGRATIONS.find(({ key }) => key === 'partner_api');

const SORT_VALUES: Readonly<Record<string, (vehicle: Vehicle) => number>> = {
  days_in_stock: ({ days_in_stock: daysInStock }) => daysInStock,
  advertised_price: ({ advertised_price: price }) => price,
  odometer_km: ({ odometer_km: kilometres }) => kilometres,
  year: ({ year }) => year,
  created_at: ({ created_at: createdAt }) => Date.parse(createdAt),
  updated_at: ({ updated_at: updatedAt }) => Date.parse(updatedAt),
};

const summaryOf = (): InventorySummary => {
  const inStock = INVENTORY.filter(({ availability: status }) => status === 'in_stock');
  return {
    total: INVENTORY.length,
    in_stock: inStock.length,
    in_transit: INVENTORY.filter(({ availability: status }) => status === 'in_transit').length,
    sold_not_delivered: INVENTORY.filter(({ availability: status }) => status === 'sold').length,
    over60: inStock.filter(({ days_in_stock: daysInStock }) => daysInStock >= AGING_DAYS).length,
    over90: inStock.filter(({ days_in_stock: daysInStock }) => daysInStock >= OLD_DAYS).length,
    is_connected: zop?.status === 'connected' && zop.is_enabled,
  };
};

/** The min and max params of GET /inventory and the value they limit; both ends count. */
const RANGES: readonly [string, string, (vehicle: Vehicle) => number][] = [
  ['min_days', 'max_days', ({ days_in_stock: daysInStock }) => daysInStock],
  ['min_price', 'max_price', ({ advertised_price: price }) => price],
  ['min_km', 'max_km', ({ odometer_km: kilometres }) => kilometres],
];

const sorted = (vehicles: Vehicle[], sort: string | null): Vehicle[] => {
  const valueOf = SORT_VALUES[sort?.replace('-', '') ?? ''];
  if (!valueOf) return vehicles;
  const direction = sort?.startsWith('-') ? -1 : 1;
  return [...vehicles].sort((first, second) => (valueOf(first) - valueOf(second)) * direction);
};

export const inventoryHandlers = [
  http.get(apiUrl('/inventory/summary'), () => success(summaryOf())),
  http.get<never>(apiUrl('/inventory'), ({ request }) => {
    const params = new URL(request.url).searchParams;
    const words = (params.get('search') ?? '').toLowerCase().split(/\s+/).filter(Boolean);
    const status = params.get('availability');
    const isAvailable = params.get('is_available') === 'true';
    const condition = params.get('condition');
    const make = params.get('make')?.toLowerCase();
    const bound = (key: string, fallback: number) => Number(params.get(key) ?? fallback);
    const ranges = RANGES.map(([min, max, valueOf]) => ({
      low: bound(min, 0),
      high: bound(max, Infinity),
      valueOf,
    }));
    if (ranges.some(({ low, high }) => low > high)) {
      return failure('VALIDATION_FAILED', 'A min is more than its max');
    }
    // Every word must match, so "civic 2024" finds the 2024 Civics
    const found = INVENTORY.filter((vehicle) => {
      const text = `${vehicleName(vehicle)} ${vehicle.stock_number} ${vehicle.vin}`.toLowerCase();
      return (
        words.every((word) => text.includes(word)) &&
        (!status || vehicle.availability === status) &&
        (!isAvailable || vehicle.availability !== 'sold') &&
        (!condition || vehicle.condition === condition) &&
        (!make || vehicle.make.toLowerCase() === make) &&
        ranges.every(
          ({ low, high, valueOf }) => valueOf(vehicle) >= low && valueOf(vehicle) <= high,
        )
      );
    });
    const page = paginate(sorted(found, params.get('sort')), params);
    return success({ ...page, items: page.items.map(withLeadCount) });
  }),
  http.get<IdParams>(apiUrl('/inventory/:id'), ({ params }) => {
    const vehicle = INVENTORY.find(({ id }) => id === params.id);
    return vehicle ? success(vehicleDetailOf(vehicle)) : notFound();
  }),
];
