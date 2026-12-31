import type { SavedFilterBase } from '@/modules/saved-filters';
import type { SelectOption } from '@/shared/types/common.types';
import type {
  InventoryTab,
  VehicleCondition,
  VehicleListArgs,
  VehicleSort,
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
  /** Without one the newest vehicle is first. */
  sort?: VehicleSort | undefined;
  /** Id of the open saved filter. */
  saved?: string | undefined;
}

/** What a saved filter of the inventory brings back; the words of the search are not part of it. */
export interface InventoryFilterView {
  filters: Omit<InventoryFilters, 'search' | 'sort' | 'saved'>;
  sort: VehicleSort | null;
}

/** One entry of GET /saved-filters?list=inventory. */
export type InventorySavedFilter = SavedFilterBase & InventoryFilterView;

/** The list as it was left, so coming back shows it again. */
export interface InventoryState {
  /** The query of the page without the search. */
  query: string;
  isOpened: boolean;
}

/** GET /inventory params from the filters; the page adds page and limit. */
export type VehicleFilterArgs = Omit<VehicleListArgs, 'page' | 'limit'>;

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

export interface InventoryFilterBarProps extends InventoryFilterButtonProps {
  chips: readonly FilterChip[];
}
