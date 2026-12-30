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
import type { SelectOption } from '@/shared/types/common.types';
import type { LeadStatConfig, LeadTabConfig } from './components/list/lead-list.types';
import type { FollowUp, LeadSortKey, NextActionType } from './leads.types';

export const FOLLOW_UP_OPTIONS: readonly SelectOption<FollowUp>[] = [
  { value: 'overdue', label: 'Overdue' },
  { value: 'no_next_action', label: 'No next action' },
  { value: 'missed_appointment', label: 'Missed appointment' },
];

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
  TYPE: 'Purchase Type',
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

export const TEAM_TEXT = {
  OWNER: 'Assigned to',
  BDC: 'BDC agents',
  BDC_AGENT: 'BDC agent',
  FINANCE: 'Finance advisor',
  /** The backend gives a new lead without an owner to its creator. */
  ME: 'Me',
  NONE: 'Not chosen',
  UNASSIGNED: 'Unassigned',
  ADD: 'Add person',
  REMOVE: 'Remove',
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
