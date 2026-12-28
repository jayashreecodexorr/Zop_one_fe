import { CarFront, Handshake, ShieldUser, UserRound } from 'lucide-react';
import { customerPath, leadPath, ROUTES } from '@/shared/constants/routes.constants';
import type { ListSearch, ResultGroup, SearchResult } from './search.types';

/** The search starts from this many letters. */
export const MIN_QUERY = 2;

/** Ctrl+K or ⌘K jumps to the search box. */
export const SEARCH_KEY = 'k';

/** The URL param a list page reads its search from. */
export const SEARCH_PARAM = 'search';

/** Pages whose list the header search filters, in place of the results below it. */
export const LIST_SEARCHES: readonly ListSearch[] = [
  { path: ROUTES.INVENTORY, placeholder: 'Search stock number, VIN, make or model...' },
];

/** The groups of the results, in this order. */
export const RESULT_GROUPS: readonly ResultGroup[] = [
  { type: 'lead', label: 'Leads', icon: ShieldUser },
  { type: 'customer', label: 'Customers', icon: UserRound },
  { type: 'vehicle', label: 'Vehicles', icon: CarFront },
  { type: 'deal', label: 'Deals', icon: Handshake },
];

/** The page a result opens. */
export const hrefOf = ({ type, id, deal_status: dealStatus }: SearchResult): string => {
  if (type === 'lead') return leadPath(id);
  if (type === 'customer') return customerPath(id);
  if (type === 'vehicle') return `${ROUTES.INVENTORY}/${id}`;
  if (dealStatus === 'delivered') return ROUTES.DEALS_DELIVERED;
  return dealStatus === 'cancelled' ? ROUTES.DEALS_CANCELLED : ROUTES.DEALS;
};

export const SEARCH_TEXT = {
  LABEL: 'Search',
  PLACEHOLDER: 'Search leads, customers, vehicles, deals, VIN...',
  SHORTCUT: '⌘K',
  HINT: 'Type at least 2 letters: a name, phone, email, stock number or VIN.',
  EMPTY: 'No results',
  RESULTS: 'Search results',
} as const;
