import type { SavedFilterBase } from '@/modules/saved-filters';
import type { LeadFilters, LeadSort, LeadTab } from './lead-filters.types';

/** What a saved filter brings back: the tab, the filter bar and the order. */
export interface SavedFilterView {
  tab: LeadTab;
  filters: LeadFilters;
  sort: LeadSort;
}

/** One entry of GET /saved-filters?list=leads. */
export type SavedFilter = SavedFilterBase & SavedFilterView;
