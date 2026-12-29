import type { SelectOption } from '@/shared/types/common.types';
import type { DayRangeLook, RangeKey } from './inventory-filters.types';
import { VEHICLE_STATUSES } from './inventory.constants';
import type { InventoryTab, VehicleCondition, VehicleStatus } from './inventory.types';

/** Every vehicle when the URL has no `status`. */
export const DEFAULT_TAB: InventoryTab = 'all';

export const STATUS_OPTIONS: readonly SelectOption<VehicleStatus>[] = (
  ['in_stock', 'in_transit', 'reserved', 'sold', 'unavailable'] as const
).map((value) => ({ value, label: VEHICLE_STATUSES[value].label }));

export const RANGE_KEYS: readonly RangeKey[] = [
  'min_days',
  'max_days',
  'min_price',
  'max_price',
  'min_km',
  'max_km',
];

/** The choices of "Days in stock"; 60+ and 90+ match the Over 60 and Over 90 cards. */
export const DAY_RANGES: readonly DayRangeLook[] = [
  { value: 'any', label: 'Any' },
  { value: '0-30', label: '0–30 days', min_days: 0, max_days: 30 },
  { value: '31-60', label: '31–60 days', min_days: 31, max_days: 60 },
  { value: '61-90', label: '61–90 days', min_days: 61, max_days: 90 },
  { value: '60+', label: '60+ days', min_days: 60 },
  { value: '90+', label: '90+ days', min_days: 90 },
];

export const CONDITION_OPTIONS: readonly SelectOption<VehicleCondition>[] = [
  { value: 'new', label: 'New' },
  { value: 'used', label: 'Used' },
];

export const FILTER_TEXT = {
  FILTERS: 'Filters',
  STATUS: 'Status',
  DAYS: 'Days in stock',
  PRICE: 'Price',
  ODOMETER: 'Odometer',
  CONDITION: 'Condition',
  ANY: 'Any',
  MIN: 'Min',
  MAX: 'Max',
  DOLLAR: '$',
  KM: 'km',
  DAYS_UNIT: 'days',
  UP_TO: 'up to',
  NOT_WHOLE: 'Enter a whole number.',
  MIN_OVER_MAX: 'Min cannot be more than max.',
  APPLY: 'Apply',
  RESET: 'Reset',
  CLEAR_ALL: 'Clear all',
  REMOVE: 'Remove filter',
  EMPTY_HINT: 'Change or clear the filters.',
  SEARCH_HINT: 'Try other words in the search above.',
} as const;
