import {
  CalendarDays,
  Car,
  CircleCheck,
  ListChecks,
  Mail,
  MessageSquareText,
  Phone,
  Trophy,
  UsersRound,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { TableHeader } from '@/shared/components/ui/ui.types';
import type { LabelledTone, SelectOption } from '@/shared/types/common.types';
import type { LeadStatConfig, LeadTabConfig } from './components/list/lead-list.types';
import type {
  FollowUp,
  JourneyStage,
  LeadSortKey,
  LeadSource,
  LeadStatus,
  LeadType,
  NextActionType,
} from './leads.types';

/** Rows per page at first; the user may pick 10 to 100. */

export const LEAD_STATUSES: Readonly<Record<LeadStatus, LabelledTone>> = {
  open: { label: 'Open', tone: 'success' },
  working: { label: 'Working', tone: 'info' },
  nurture: { label: 'Nurture', tone: 'primary' },
  sold: { label: 'Sold', tone: 'success' },
  lost: { label: 'Lost', tone: 'danger' },
  junk: { label: 'Junk', tone: 'neutral' },
};

export const LEAD_TYPES: Readonly<Record<LeadType, string>> = {
  finance: 'Finance',
  lease: 'Lease',
  cash: 'Cash',
};

export const LEAD_SOURCES: Readonly<Record<LeadSource, string>> = {
  meta_ads: 'Meta Ads',
  website: 'Website',
  google_ads: 'Google Ads',
  walk_in: 'Walk-in',
  phone_up: 'Phone Up',
  referral: 'Referral',
};

export const STATUS_OPTIONS: readonly SelectOption<LeadStatus>[] = [
  { value: 'open', label: LEAD_STATUSES.open.label },
  { value: 'working', label: LEAD_STATUSES.working.label },
  { value: 'nurture', label: LEAD_STATUSES.nurture.label },
  { value: 'sold', label: LEAD_STATUSES.sold.label },
  { value: 'lost', label: LEAD_STATUSES.lost.label },
  { value: 'junk', label: LEAD_STATUSES.junk.label },
];

export const TYPE_OPTIONS: readonly SelectOption<LeadType>[] = [
  { value: 'finance', label: LEAD_TYPES.finance },
  { value: 'lease', label: LEAD_TYPES.lease },
  { value: 'cash', label: LEAD_TYPES.cash },
];

export const SOURCE_OPTIONS: readonly SelectOption<LeadSource>[] = [
  { value: 'meta_ads', label: LEAD_SOURCES.meta_ads },
  { value: 'website', label: LEAD_SOURCES.website },
  { value: 'google_ads', label: LEAD_SOURCES.google_ads },
  { value: 'walk_in', label: LEAD_SOURCES.walk_in },
  { value: 'phone_up', label: LEAD_SOURCES.phone_up },
  { value: 'referral', label: LEAD_SOURCES.referral },
];

export const FOLLOW_UP_OPTIONS: readonly SelectOption<FollowUp>[] = [
  { value: 'overdue', label: 'Overdue' },
  { value: 'no_next_action', label: 'No next action' },
  { value: 'missed_appointment', label: 'Missed appointment' },
];

export const JOURNEY_STEPS: readonly SelectOption<JourneyStage>[] = [
  { value: 'created', label: 'Created' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'appointment', label: 'Appt.' },
  { value: 'visit', label: 'Visit' },
  { value: 'test_drive', label: 'Test Drive' },
  { value: 'numbers', label: 'Numbers' },
  { value: 'sold', label: 'Sold' },
];

/** Every lead is created, so the dots of the list start with the first contact. */
export const LIST_JOURNEY_STEPS = JOURNEY_STEPS.filter(({ value }) => value !== 'created');

export const NEXT_ACTION_ICONS: Readonly<Record<NextActionType, LucideIcon>> = {
  call: Phone,
  message: MessageSquareText,
  email: Mail,
  task: ListChecks,
};

export const LEAD_TABS: readonly LeadTabConfig[] = [
  { value: 'all', label: 'All Leads', statKey: 'total' },
  { value: 'mine', label: 'My Leads', statKey: 'mine' },
  { value: 'unread', label: 'Unread', statKey: 'unread' },
  { value: 'appointments_today', label: 'Appointments Today', statKey: 'appointments_today' },
  { value: 'in_showroom', label: 'In Showroom', statKey: 'in_showroom' },
  { value: 'be_back', label: 'Be Back', statKey: 'be_back' },
];

export const LEAD_STAT_CARDS: readonly LeadStatConfig[] = [
  { key: 'total', label: 'Total Leads', icon: UsersRound, tone: 'primary' },
  { key: 'untouched', label: 'Untouched', icon: Zap, tone: 'warning' },
  { key: 'appointments_today', label: 'Appointments Today', icon: CalendarDays, tone: 'primary' },
  { key: 'in_showroom', label: 'In Showroom', icon: Car, tone: 'primary' },
  { key: 'be_back', label: 'Be Back', icon: CircleCheck, tone: 'info' },
  { key: 'sold_month_to_date', label: 'Sold (MTD)', icon: Trophy, tone: 'success' },
];

export const LEADS_TEXT = {
  TITLE: 'Leads',
  UNASSIGNED: 'Unassigned',
  ADD: 'Add Lead',
  TABS: 'Lead lists',
  STATUS: 'Status',
  OWNER: 'Assigned to',
  SOURCE: 'Lead Source',
  TYPE: 'Lead Type',
  JOURNEY: 'Journey',
  MORE_FILTERS: 'More Filters',
  FOLLOW_UP: 'Follow-up',
  LIST_VIEW: 'List view',
  GRID_VIEW: 'Grid view',
  SELECT_ALL: 'Select all leads on this page',
  SELECT: 'Select',
  MORE: 'more',
  CONFIRMED: 'Confirmed',
  NONE: '—',
  EMPTY: 'No leads found',
  EMPTY_HINT: 'Change the tab or the filters to see more leads.',
  UNIT: 'leads',
} as const;

/** Small laptops have no room for the last column. */
export const WIDE_ONLY = 'max-[1400px]:hidden';

export const LEAD_COLUMNS: readonly TableHeader<LeadSortKey>[] = [
  { label: 'Customer', sortKey: 'name' },
  { label: 'Contact' },
  { label: 'Assigned to', sortKey: 'owner' },
  { label: 'Source / Campaign' },
  { label: 'Status' },
  { label: 'Journey', sortKey: 'journey' },
  { label: 'Vehicle Interest' },
  { label: 'Appointment' },
  { label: 'Next Action' },
  { label: 'Last Activity', className: WIDE_ONLY },
];
