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
import type { SelectOption } from '@/shared/types/common.types';
import type { LeadStatConfig, LeadTabConfig } from './components/list/lead-list.types';
import type { FollowUp, LeadSortKey, NextActionType } from './leads.types';

export const FOLLOW_UP_OPTIONS: readonly SelectOption<FollowUp>[] = [
  { value: 'overdue', label: 'Overdue', dot: 'bg-danger' },
  { value: 'no_next_action', label: 'No next action', dot: 'bg-attention' },
  { value: 'missed_appointment', label: 'Missed appointment', dot: 'bg-danger' },
];

export const NEXT_ACTION_ICONS: Readonly<Record<NextActionType, LucideIcon>> = {
  call: Phone,
  message: MessageSquareText,
  email: Mail,
  task: ListChecks,
};

export const LEAD_TABS: readonly LeadTabConfig[] = [
  { value: 'all', label: 'All', statKey: 'total' },
  { value: 'mine', label: 'My leads', statKey: 'mine' },
  { value: 'unread', label: 'Unread', statKey: 'unread' },
  { value: 'appointments_today', label: 'Appointments today', statKey: 'appointments_today' },
  { value: 'in_showroom', label: 'In showroom', statKey: 'in_showroom' },
  { value: 'be_back', label: 'Be-back', statKey: 'be_back' },
];

/** Value of the "Assigned to" filter for leads without a salesperson. */
export const UNASSIGNED_OWNER = 'unassigned';

export const LEAD_STAT_CARDS: readonly LeadStatConfig[] = [
  { key: 'total', label: 'Total leads', icon: UsersRound, tone: 'primary' },
  { key: 'untouched', label: 'Untouched', icon: Zap, tone: 'warning' },
  { key: 'appointments_today', label: 'Appointments today', icon: CalendarDays, tone: 'primary' },
  { key: 'in_showroom', label: 'In showroom', icon: Car, tone: 'primary' },
  { key: 'be_back', label: 'Be-back', icon: CircleCheck, tone: 'info' },
  { key: 'sold_month_to_date', label: 'Sold (MTD)', icon: Trophy, tone: 'success' },
];

export const LEADS_TEXT = {
  TITLE: 'Leads',
  UNASSIGNED: 'Unassigned',
  ADD: 'Add lead',
  TABS: 'Lead lists',
  STATUS: 'Status',
  OWNER: 'Assigned to',
  SOURCE: 'Lead source',
  TYPE: 'Lead type',
  STAGE: 'Stage',
  ONE_VEHICLE: 'Leads of one vehicle',
  FOLLOW_UP: 'Follow-up',
  LIST_VIEW: 'List view',
  GRID_VIEW: 'Grid view',
  ALL: 'All leads',
  SELECT_ALL: 'Select all leads on this page',
  SELECT: 'Select',
  MORE: 'more',
  CONFIRMED: 'Confirmed',
  PIPELINE: 'pipeline',
  NO_NEXT_ACTION: 'No next action',
  OVERDUE: 'Overdue',
  MISSED: 'Missed appointment',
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

/** What the API sorts by for the sortable columns. */
export const LEAD_SORT_KEYS: Readonly<Record<string, LeadSortKey>> = {
  customer: 'name',
  assigned_to: 'owner',
  last_activity: 'last_activity',
  created_at: 'created_at',
  updated_at: 'updated_at',
};
