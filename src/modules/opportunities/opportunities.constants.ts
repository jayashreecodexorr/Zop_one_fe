import type { JourneyStage } from '@/modules/leads';
import type { TableHeader } from '@/shared/components/ui/ui.types';
import { ROUTES } from '@/shared/constants/routes.constants';
import type {
  DaysOption,
  OpportunityStage,
  OpportunityTabConfig,
  StageConfig,
} from './opportunities.types';

export const OPPORTUNITY_TEXT = {
  TABS: 'Opportunity views',
  MINE: 'My Opportunities',
  ALL: 'All Opportunities',
  LOST: 'Lost',
  SALESPERSON: 'Salesperson',
  SOURCE: 'Lead Source',
  VEHICLE: 'Vehicle',
  DAYS: 'Days in stage',
  BOARD: 'Board',
  LIST: 'List',
  VIEW: 'Board or list',
  ADD_LEAD: 'Add Lead',
  NEXT: 'Next:',
  NO_NEXT_ACTION: 'No next action',
  OVERDUE: 'overdue',
  HOT: 'Hot',
  UNASSIGNED: 'Unassigned',
  QUOTE_SENT: 'Quote sent',
  SEND_QUOTE: 'Send Quote',
  MARK_SOLD: 'Mark as Sold',
  DAYS_SHORT: 'd',
  CONFIRMED: 'Confirmed',
  NOT_CONFIRMED: 'Not confirmed',
  EMPTY_COLUMN: 'No leads here',
  MOVED: 'Moved to',
  CUSTOMER: 'Customer',
  STAGE: 'Stage',
  NEXT_ACTION: 'Next action',
  STATUS: 'Status',
  REASON: 'Reason',
  NO_REASON: '—',
  LOST_AT: 'Lost on',
  NEW_LEAD: 'New lead for this customer',
  NO_RESULTS: 'No opportunities match the filters.',
  NO_LOST: 'No lost leads.',
  ACTION: 'Action',
  SEARCH_VEHICLE: 'Search vehicle',
} as const;

/** The board columns, left to right. */
export const STAGES: Readonly<Record<OpportunityStage, StageConfig>> = {
  new: { label: 'New', dot: 'bg-slate-400' },
  contacted: { label: 'Contacted', dot: 'bg-info' },
  appointment: { label: 'Appt. Set', dot: 'bg-primary' },
  visit: { label: 'Visit / Test Drive', dot: 'bg-warning' },
  numbers: { label: 'Numbers', dot: 'bg-success' },
};

export const STAGE_ORDER: readonly OpportunityStage[] = [
  'new',
  'contacted',
  'appointment',
  'visit',
  'numbers',
];

export const OPPORTUNITY_TABS: readonly OpportunityTabConfig[] = [
  { value: 'mine', label: OPPORTUNITY_TEXT.MINE, href: ROUTES.OPPORTUNITIES_MINE },
  { value: 'all', label: OPPORTUNITY_TEXT.ALL, href: ROUTES.OPPORTUNITIES_ALL },
  { value: 'lost', label: OPPORTUNITY_TEXT.LOST, href: ROUTES.OPPORTUNITIES_LOST },
];

/** The journey stage a card dropped on a column gets; Visit / Test Drive sends visit. */
export const JOURNEY_STAGE_OF: Readonly<Record<OpportunityStage, JourneyStage>> = {
  new: 'created',
  contacted: 'contacted',
  appointment: 'appointment',
  visit: 'visit',
  numbers: 'numbers',
};

export const DAYS_OPTIONS: readonly DaysOption[] = [
  { value: '3', label: '3+ days' },
  { value: '7', label: '7+ days' },
  { value: '14', label: '14+ days' },
];

export const LIST_HEADERS: readonly TableHeader<never>[] = [
  { label: OPPORTUNITY_TEXT.CUSTOMER },
  { label: OPPORTUNITY_TEXT.VEHICLE },
  { label: OPPORTUNITY_TEXT.STAGE },
  { label: OPPORTUNITY_TEXT.NEXT_ACTION },
  { label: OPPORTUNITY_TEXT.SALESPERSON },
  { label: OPPORTUNITY_TEXT.DAYS },
];

export const LOST_HEADERS: readonly TableHeader<never>[] = [
  { label: OPPORTUNITY_TEXT.CUSTOMER },
  { label: OPPORTUNITY_TEXT.VEHICLE },
  { label: OPPORTUNITY_TEXT.STATUS },
  { label: OPPORTUNITY_TEXT.REASON },
  { label: OPPORTUNITY_TEXT.LOST_AT },
  { label: OPPORTUNITY_TEXT.SALESPERSON },
  { label: OPPORTUNITY_TEXT.ACTION },
];

export const PICKER_TEXT = {
  book: 'Book Appointment',
  sold: 'Mark as Sold',
  SEARCH: 'Search customer or vehicle',
  NONE: 'No lead matches.',
} as const;
