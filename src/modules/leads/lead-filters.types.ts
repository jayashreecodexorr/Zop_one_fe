import type { PageArgs, PaginatedList } from '@/shared/types/pagination.types';
import type { FollowUp } from './lead-columns.types';
import type { JourneyStage } from './lead-journey.types';
import type { LeadStatus } from './lead-status.types';
import type { LeadListItem, LeadSource, LeadType } from './leads.types';

export type LeadTab = 'all' | 'mine' | 'unread' | 'appointments_today' | 'in_showroom' | 'be_back';
export type LeadsView = 'list' | 'grid';
export type LeadSortKey = 'last_activity' | 'created_at' | 'updated_at' | 'name' | 'owner';
/** "-name" is descending. */
export type LeadSort = LeadSortKey | `-${LeadSortKey}`;

/** The filter bar. A lead passes when it has one of the values of every filter that is on. */
export interface LeadFilters {
  status?: LeadStatus[];
  /** Ids of salespeople, or "unassigned". The second salesperson counts too. */
  assigned_to?: string[];
  source?: LeadSource[];
  lead_type?: LeadType[];
  follow_up?: FollowUp[];
}

/** Filters without a place in the bar; a link of the dashboard or the inventory sets them. */
export interface LeadLinkFilters {
  journey?: JourneyStage;
  /** Leads that want this vehicle. */
  inventory_vehicle_id?: string;
}

export interface LeadListArgs extends LeadFilters, LeadLinkFilters, PageArgs {
  tab: LeadTab;
  sort: LeadSort;
}

export type LeadList = PaginatedList<LeadListItem>;

export interface LeadsState {
  tab: LeadTab;
  filters: LeadFilters;
  linkFilters: LeadLinkFilters;
  view: LeadsView;
  sort: LeadSort;
  page: number;
  /** Rows per page. */
  limit: number;
  /** The open saved filter; null is "All leads". */
  savedFilterId: string | null;
  /** False until the default filter of the user or the filter of a link is applied. */
  isReady: boolean;
}

export type LeadsPreset = Pick<LeadsState, 'tab' | 'filters' | 'linkFilters'>;
export type LeadsViewChoice = Pick<LeadsState, 'tab' | 'filters' | 'sort' | 'savedFilterId'>;
