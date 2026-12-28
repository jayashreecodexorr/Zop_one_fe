import type { SelectOption } from '@/shared/types/common.types';
import type {
  InventoryTab,
  VehicleCondition,
  VehicleListArgs,
  VehicleStatus,
} from './inventory.types';

/** Whole numbers ≥ 0; both ends are included. */
export type RangeKey = 'min_days' | 'max_days' | 'min_price' | 'max_price' | 'min_km' | 'max_km';

/** One param of the page URL, as Next.js gives it. */
export type QueryValue = string | string[] | undefined;

/** The list as the URL keeps it: `/inventory?status=…&min_days=…`. */
export interface InventoryFilters extends Partial<Record<RangeKey, number>> {
  tab: InventoryTab;
  /** Typed in the header search. */
  search: string;
  condition?: VehicleCondition | undefined;
}

/** GET /inventory params from the filters; the page adds page, limit and sort. */
export type VehicleFilterArgs = Omit<VehicleListArgs, 'page' | 'limit' | 'sort'>;

/** The parts of the filter button; each one is a chip above the table. */
export type FilterGroup = 'status' | 'days' | 'price' | 'km' | 'condition';

/** The filter fields one chip clears. */
export type GroupKey = RangeKey | 'condition';

type DayRange = 'any' | '0-30' | '31-60' | '61-90' | '60+' | '90+';

export interface DayRangeLook extends SelectOption<DayRange> {
  min_days?: number;
  max_days?: number;
}

export interface FilterChip {
  group: FilterGroup;
  label: string;
}

/** What the panel holds while it is open: text, so a field can be empty. */
export interface FilterDraft {
  /** Empty for every status. */
  status: VehicleStatus | '';
  /** Empty while the URL has days that match no choice. */
  days: DayRange | '';
  min_price: string;
  max_price: string;
  min_km: string;
  max_km: string;
  condition: VehicleCondition | '';
}

export interface InventoryPageProps {
  filters: InventoryFilters;
}

export interface InventoryFilterButtonProps {
  filters: InventoryFilters;
  onApply: (filters: InventoryFilters) => void;
}

export interface FilterPanelProps extends InventoryFilterButtonProps {
  onClose: () => void;
}

export interface FilterChipsProps {
  chips: readonly FilterChip[];
  onRemove: (group: FilterGroup) => void;
  onClear: () => void;
}

export interface RangeFieldsProps {
  label: string;
  unit: string;
  min: string;
  max: string;
  error: string | undefined;
  onMin: (value: string) => void;
  onMax: (value: string) => void;
}
