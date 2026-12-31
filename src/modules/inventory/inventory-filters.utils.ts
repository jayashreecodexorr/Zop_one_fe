import { formatCurrency, formatNumber } from '@/shared/utils/format-currency';
import {
  CONDITION_OPTIONS,
  DAY_RANGES,
  DEFAULT_TAB,
  FILTER_TEXT,
  RANGE_KEYS,
  SORT_KEYS,
} from './inventory-filters.constants';
import type {
  FilterChip,
  FilterDraft,
  FilterGroup,
  GroupKey,
  InventoryFilters,
  InventoryFilterView,
  QueryValue,
  VehicleFilterArgs,
} from './inventory-filters.types';
import type { InventoryTab, VehicleSort, VehicleStatus } from './inventory.types';

const TABS: readonly InventoryTab[] = ['all', 'in_stock', 'in_transit', 'sold'];

const GROUP_KEYS: Readonly<Record<Exclude<FilterGroup, 'status'>, readonly GroupKey[]>> = {
  days: ['min_days', 'max_days'],
  price: ['min_price', 'max_price'],
  km: ['min_km', 'max_km'],
  condition: ['condition'],
};

/** "12" is 12; empty, "-1", "1.5" or text is not a number here. */
const wholeOf = (value: QueryValue): number | undefined =>
  typeof value === 'string' && /^\d+$/.test(value.trim()) ? Number(value) : undefined;

const textOf = (value: number | undefined): string => (value === undefined ? '' : String(value));

const SORTS = SORT_KEYS.flatMap((key): VehicleSort[] => [key, `-${key}`]);

/** The filters of `/inventory?…`; wrong values are left out. */
export const filtersOf = (query: Readonly<Record<string, QueryValue>>): InventoryFilters => {
  const filters: InventoryFilters = {
    tab: TABS.find((tab) => tab === query.status) ?? DEFAULT_TAB,
    search: typeof query.search === 'string' ? query.search.trim() : '',
    condition: CONDITION_OPTIONS.find(({ value }) => value === query.condition)?.value,
    sort: SORTS.find((sort) => sort === query.sort),
    saved: typeof query.saved === 'string' && query.saved ? query.saved : undefined,
  };
  RANGE_KEYS.forEach((key) => {
    const value = wholeOf(query[key]);
    if (value !== undefined) filters[key] = value;
  });
  return filters;
};

/** `?status=…&min_days=…`, only what is set; every status is left out. */
export const queryOf = (filters: InventoryFilters): string => {
  const params = new URLSearchParams();
  if (filters.tab !== DEFAULT_TAB) params.set('status', filters.tab);
  if (filters.search) params.set('search', filters.search);
  if (filters.condition) params.set('condition', filters.condition);
  RANGE_KEYS.forEach((key) => {
    const value = filters[key];
    if (value !== undefined) params.set(key, String(value));
  });
  if (filters.sort) params.set('sort', filters.sort);
  if (filters.saved) params.set('saved', filters.saved);
  const text = params.toString();
  return text ? `?${text}` : '';
};

/** The params of GET /inventory; undefined ones are not sent. */
export const argsOf = (filters: InventoryFilters): VehicleFilterArgs => {
  const { tab, search, ...args } = filters;
  // Only the page knows the saved filter; the API refuses it
  delete args.saved;
  return {
    ...args,
    availability: tab === 'all' ? undefined : tab,
    search: search || undefined,
  };
};

export const withoutGroup = (filters: InventoryFilters, group: FilterGroup): InventoryFilters => {
  if (group === 'status') return { ...filters, tab: DEFAULT_TAB };
  const next = { ...filters };
  GROUP_KEYS[group].forEach((key) => delete next[key]);
  return next;
};

/** Reset keeps the header search and the order; without a filter no saved one is open either. */
export const clearedOf = ({ search, sort }: InventoryFilters): InventoryFilters => ({
  tab: DEFAULT_TAB,
  search,
  sort,
});

/** The page without what is not a filter: the search and the open saved filter. */
export const viewOf = ({
  tab,
  condition,
  sort,
  ...page
}: InventoryFilters): InventoryFilterView => {
  const filters: InventoryFilterView['filters'] = { tab, condition };
  RANGE_KEYS.forEach((key) => {
    if (page[key] !== undefined) filters[key] = page[key];
  });
  return { filters, sort: sort ?? null };
};

export const ALL_VIEW: InventoryFilterView = { filters: { tab: DEFAULT_TAB }, sort: null };

/** The page after a saved filter, or the whole list, is opened; the search stays. */
export const openedOf = (
  { filters, sort }: InventoryFilterView,
  search: string,
  saved?: string,
): InventoryFilters => ({ ...filters, search, sort: sort ?? undefined, saved });

export const isSameView = (first: InventoryFilterView, second: InventoryFilterView): boolean =>
  queryOf(openedOf(first, '')) === queryOf(openedOf(second, ''));

const hasFilters = (filters: InventoryFilters): boolean =>
  !isSameView({ ...viewOf(filters), sort: null }, ALL_VIEW);

/** Without any filter left it is "All inventory" again, not the saved filter. */
export const closedWhenEmpty = (filters: InventoryFilters): InventoryFilters =>
  hasFilters(filters) ? filters : { ...filters, saved: undefined };

/** Save shows for filters that differ from the open saved filter. */
export const canSaveView = (
  filters: InventoryFilters,
  open: InventoryFilterView | undefined,
): boolean =>
  !isSameView(viewOf(filters), open ?? ALL_VIEW) && (open !== undefined || hasFilters(filters));

const rangeText = (
  min: number | undefined,
  max: number | undefined,
  format: (value: number) => string,
): string | undefined => {
  if (min !== undefined && max !== undefined) return `${format(min)} – ${format(max)}`;
  if (min !== undefined) return `${format(min)}+`;
  return max === undefined ? undefined : `${FILTER_TEXT.UP_TO} ${format(max)}`;
};

const dayRangeOf = ({ min_days: minDays, max_days: maxDays }: InventoryFilters) =>
  DAY_RANGES.find((range) => range.min_days === minDays && range.max_days === maxDays);

/** One chip for each part that is set, in the order of the panel. `statusName` names the status. */
export const chipsOf = (
  filters: InventoryFilters,
  statusName: (status: VehicleStatus) => string,
): FilterChip[] => {
  const days =
    dayRangeOf(filters)?.label ??
    rangeText(filters.min_days, filters.max_days, (value) => `${value} ${FILTER_TEXT.DAYS_UNIT}`);
  const hasDays = filters.min_days !== undefined || filters.max_days !== undefined;
  const parts: [FilterGroup, string, string | undefined][] = [
    ['status', FILTER_TEXT.STATUS, filters.tab === 'all' ? undefined : statusName(filters.tab)],
    ['days', FILTER_TEXT.DAYS, hasDays ? days : undefined],
    ['price', FILTER_TEXT.PRICE, rangeText(filters.min_price, filters.max_price, formatCurrency)],
    [
      'km',
      FILTER_TEXT.ODOMETER,
      rangeText(
        filters.min_km,
        filters.max_km,
        (value) => `${formatNumber(value)} ${FILTER_TEXT.KM}`,
      ),
    ],
    [
      'condition',
      FILTER_TEXT.CONDITION,
      CONDITION_OPTIONS.find(({ value }) => value === filters.condition)?.label,
    ],
  ];
  return parts.flatMap(([group, name, value]) =>
    value === undefined ? [] : [{ group, label: `${name}: ${value}` }],
  );
};

/** The panel starts from the filters in the URL; days set by hand show no choice. */
export const draftOf = (filters: InventoryFilters): FilterDraft => ({
  status: filters.tab === 'all' ? '' : filters.tab,
  days: dayRangeOf(filters)?.value ?? '',
  min_price: textOf(filters.min_price),
  max_price: textOf(filters.max_price),
  min_km: textOf(filters.min_km),
  max_km: textOf(filters.max_km),
  condition: filters.condition ?? '',
});

/** A message for a min and max pair, or undefined when they are fine. */
export const rangeErrorOf = (min: string, max: string): string | undefined => {
  const low = wholeOf(min);
  const high = wholeOf(max);
  if ((min.trim() && low === undefined) || (max.trim() && high === undefined)) {
    return FILTER_TEXT.NOT_WHOLE;
  }
  return low !== undefined && high !== undefined && low > high
    ? FILTER_TEXT.MIN_OVER_MAX
    : undefined;
};

/** The filters after Apply; an empty days choice keeps the days from the URL. */
export const appliedOf = (filters: InventoryFilters, draft: FilterDraft): InventoryFilters => {
  const range = DAY_RANGES.find(({ value }) => value === draft.days);
  return {
    ...clearedOf(filters),
    saved: filters.saved,
    tab: draft.status || DEFAULT_TAB,
    condition: draft.condition || undefined,
    min_days: range ? range.min_days : filters.min_days,
    max_days: range ? range.max_days : filters.max_days,
    min_price: wholeOf(draft.min_price),
    max_price: wholeOf(draft.max_price),
    min_km: wholeOf(draft.min_km),
    max_km: wholeOf(draft.max_km),
  };
};
