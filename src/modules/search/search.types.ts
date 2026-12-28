import type { LucideIcon } from 'lucide-react';
import type { DealStatus } from '@/modules/deals';

type SearchResultType = 'lead' | 'customer' | 'vehicle' | 'deal';

export interface ResultGroup {
  type: SearchResultType;
  label: string;
  icon: LucideIcon;
}

/** One row of GET /search?q=: at most a few of each type, best matches first. */
export interface SearchResult {
  type: SearchResultType;
  id: string;
  title: string;
  /** For example the phone and status of a lead, or the stock number and price of a vehicle. */
  subtitle: string;
  /** Deals only: the tab of the Deals page that holds the deal. */
  deal_status?: DealStatus;
}

export interface SearchArgs {
  /** Name, phone, email, stock number, VIN, year, make or model. */
  q: string;
}

/** A page whose list the header search filters through `?search=`. */
export interface ListSearch {
  path: string;
  placeholder: string;
}
