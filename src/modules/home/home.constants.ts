import { ROUTES } from '@/shared/constants/routes.constants';
import type { LabelledTone } from '@/shared/types/common.types';
import type {
  ActionPlanKey,
  AttentionKey,
  HomeDealStage,
  LeadCountLink,
  PriorityAction,
  PrioritySignal,
} from './home.types';

export const HOME_TEXT = {
  GREETING: 'Good morning,',
  SALES_SUBTITLE: "Here's your sales workspace for today.",
  TEAM_SUBTITLE: "Here's how your team is doing today.",
  SOLD_MTD: 'Vehicles Sold MTD',
  TEAM_SOLD: 'Team Sold MTD',
  OF_TARGET: 'of target',
  OPPORTUNITIES: 'Opportunities',
  OPEN_OPPORTUNITIES: 'Open Opportunities',
  VS_LAST_WEEK: 'vs last 7 days',
  APPOINTMENTS: 'Appointments',
  TODAY: 'today',
  TEST_DRIVES: 'Test Drives',
  IN_FINANCE: 'In Finance',
  ACTIVE_DEALS: 'active deals',
  PENDING_DELIVERY: 'Pending Delivery',
  SOLD_NOT_DELIVERED: 'sold (not delivered)',
  UNASSIGNED: 'Unassigned Leads',
  NEED_OWNER: 'need a salesperson',
  IN_SHOWROOM: 'In Showroom',
  IN_PIPELINE: 'in the pipeline',
  RIGHT_NOW: 'right now',
  ACTION_PLAN: 'My Action Plan · Today',
  WORK_QUEUE: 'Work My Queue',
  SCHEDULE: "Today's Schedule",
  VIEW_CALENDAR: 'View calendar',
  NO_SCHEDULE: 'Nothing booked today.',
  CONFIRMED: 'Confirmed',
  NOT_CONFIRMED: 'Not confirmed',
  PRIORITIES: 'Priority Opportunities',
  NO_PRIORITIES: 'No opportunity needs you right now.',
  OPPORTUNITY_PIPELINE: 'Opportunity Pipeline',
  DEAL_PIPELINE: 'Deal Pipeline',
  TEAM_OPPORTUNITIES: 'Team Opportunities',
  TEAM_DEALS: 'Team Deals',
  VIEW_PIPELINE: 'View pipeline',
  LEADERBOARD: 'Team Leaderboard',
  SALESPERSON: 'Salesperson',
  OPEN_LEADS: 'Open leads',
  APPTS_TODAY: 'Appts today',
  SOLD_TARGET: 'Sold / target',
  OVERDUE: 'Overdue',
  FIRST_RESPONSE: 'Avg. first response',
  MIN: 'min',
  NO_TEAM: 'No salespeople in this location.',
  UNASSIGNED_TITLE: 'Unassigned Leads',
  NO_UNASSIGNED: 'Every lead has a salesperson.',
  ASSIGN: 'Assign',
  NEEDS_ATTENTION: 'Needs Attention',
} as const;

/** Each line opens the leads list with the same filter, only the user's own leads. */
export const ACTION_PLAN: readonly LeadCountLink<ActionPlanKey>[] = [
  {
    key: 'overdue',
    label: 'Overdue follow-ups',
    tone: 'danger',
    query: { follow_up: 'overdue' },
    isMineOnly: true,
  },
  {
    key: 'newLeads',
    label: 'New leads to contact',
    tone: 'primary',
    query: { journey: 'created' },
    isMineOnly: true,
  },
  {
    key: 'confirmAppointments',
    label: "Confirm today's appointments",
    tone: 'info',
    query: { tab: 'appointments_today' },
    isMineOnly: true,
  },
  {
    key: 'noNextAction',
    label: 'Leads with no next action',
    tone: 'warning',
    query: { follow_up: 'no_next_action' },
    isMineOnly: true,
  },
  {
    key: 'pendingDeposits',
    label: 'Collect pending deposits',
    tone: 'success',
    query: {},
    href: `${ROUTES.DEALS}?stage=deposit`,
  },
];

export const ATTENTION: readonly LeadCountLink<AttentionKey>[] = [
  {
    key: 'overdue',
    label: 'Team overdue follow-ups',
    tone: 'danger',
    query: { follow_up: 'overdue' },
  },
  {
    key: 'noNextAction',
    label: 'Leads with no next action',
    tone: 'warning',
    query: { follow_up: 'no_next_action' },
  },
  {
    key: 'unconfirmedToday',
    label: 'Unconfirmed appointments today',
    tone: 'info',
    query: { tab: 'appointments_today' },
  },
  {
    key: 'numbersStale',
    label: 'Deals in Numbers over 3 days',
    tone: 'primary',
    query: { journey: 'numbers' },
  },
];

export const DEAL_STAGES: Readonly<Record<HomeDealStage, string>> = {
  deposit: 'Deposit',
  in_finance: 'In Finance',
  prep: 'Vehicle Prep',
  ready: 'Ready to Deliver',
  delivered_today: 'Delivered Today',
};

export const PRIORITY_SIGNALS: Readonly<Record<PrioritySignal, LabelledTone>> = {
  high_intent: { label: 'High intent', tone: 'danger' },
  test_drive_done: { label: 'Test drive done', tone: 'success' },
  numbers: { label: 'Numbers', tone: 'warning' },
  in_market: { label: 'In market', tone: 'info' },
};

export const PRIORITY_ACTIONS: Readonly<Record<PriorityAction, string>> = {
  send_quote: 'Send Quote',
  call: 'Call',
  mark_sold: 'Mark as Sold',
  confirm: 'Confirm',
};
