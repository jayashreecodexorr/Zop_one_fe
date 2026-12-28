import type { LabelledTone, SelectOption } from '@/shared/types/common.types';
import type {
  CustomerKind,
  ProfileAmountField,
  Engagement,
  RequestedItemKey,
  RequestedItemStatus,
  Timeframe,
} from './lead-profile.types';

export const ENGAGEMENTS: Readonly<Record<Engagement, LabelledTone>> = {
  engaged: { label: 'Engaged', tone: 'success' },
  cooling: { label: 'Cooling', tone: 'warning' },
  cold: { label: 'Cold', tone: 'neutral' },
  no_response: { label: 'No response', tone: 'danger' },
};

export const CUSTOMER_KINDS: Readonly<Record<CustomerKind, string>> = {
  retail: 'Retail',
};

export const TIMEFRAMES: Readonly<Record<Timeframe, string>> = {
  this_week: 'This week',
  this_month: 'This month',
  three_months: 'Within 3 months',
  browsing: 'Just browsing',
};

export const TIMEFRAME_OPTIONS: readonly SelectOption<Timeframe>[] = (
  ['this_week', 'this_month', 'three_months', 'browsing'] as const
).map((value) => ({ value, label: TIMEFRAMES[value] }));

/** The amount fields of the lead details, in the order of the forms. */
export const PROFILE_AMOUNTS: readonly ProfileAmountField[] = [
  { key: 'budget_min', label: 'Budget from ($)' },
  { key: 'budget_max', label: 'Budget to ($)' },
  { key: 'payment_goal', label: 'Payment goal per month ($)' },
  { key: 'max_down_payment', label: 'Down payment ($)' },
];

/** A typed amount in dollars; empty is not known (null). */
export const amountOf = (text: string): number | null => {
  const value = Number(text.replaceAll(',', ''));
  return text.trim() === '' || Number.isNaN(value) ? null : value;
};

export const REQUESTED_ITEMS: Readonly<Record<RequestedItemKey, string>> = {
  drivers_license: "Driver's License",
  insurance: 'Proof of Insurance',
  proof_of_income: 'Proof of Income (Pay Stub)',
  trade_payoff: 'Trade Payoff',
};

export const REQUESTED_STATUSES: Readonly<Record<RequestedItemStatus, string>> = {
  received: 'Received',
  requested: 'Requested',
  missing: 'Request',
};

export const PROFILE_TEXT = {
  DETAILS: 'Lead Details',
  EDIT: 'Edit',
  EDIT_TITLE: 'Edit lead details',
  SAVE: 'Save',
  SAVED: 'Lead details saved.',
  TYPE: 'Type',
  INTEREST: 'Interest',
  BUDGET: 'Budget',
  PAYMENT_GOAL: 'Payment Goal',
  DOWN_PAYMENT: 'Down Payment',
  TIMEFRAME: 'Timeframe',
  PER_MONTH: '/ month',
  NOT_SET: '—',
  SCORE: 'Score',
  SOFT_PULL: 'Soft Pull',
  HARD_PULL: 'Hard Pull',
  TRADE: 'Trade Information',
  NO_TRADE: 'No trade-in.',
  TRADE_VALUE: 'Trade Value',
  PAYOFF: 'Payoff',
  EQUITY: 'Equity',
  TRADE_AGREED: 'Customer agrees to trade value',
  TRADE_PENDING: 'Trade value not agreed yet',
  COMPLETED: 'Completed',
  REQUESTED_ITEMS: 'Requested Items',
  REQUEST: 'Request',
  REQUEST_TITLE: 'Request items',
  REQUEST_HINT: 'The customer gets one SMS and email listing these items.',
  REQUEST_SEND: 'Send request',
  REQUEST_SENT: 'Sent to the customer by email.',
  REQUEST_NOT_EMAILED:
    'Marked as requested; the email could not be sent, so ask the customer yourself.',
  MARK_RECEIVED: 'Mark as received',
  RECEIVED: 'Received',
  MARKED_RECEIVED: 'Marked as received.',
  NOTHING_TO_REQUEST: 'Every item is received or already requested.',
  FLAG: 'Flag this lead',
  UNFLAG: 'Remove flag',
  FLAGGED: 'Lead flagged.',
  UNFLAGGED: 'Flag removed.',
  LEAD_INFO: 'Lead information',
  QUICK_ACTIONS: 'Quick Actions',
  CREATE_APPOINTMENT: 'Create Appointment',
  ADD_TASK: 'Add Task',
  CREATE_QUOTE: 'Create Quote',
  REQUEST_ITEMS: 'Request Items',
  SALES_REP: 'Sales Rep',
  BDC: 'BDC',
  NONE: 'None',
} as const;

/** Several cards in one box: the box has the border, a line splits the cards inside it. */
export const CARD_GROUP =
  'border-line rounded-card shadow-card flex flex-col border bg-white *:rounded-none *:border-0 *:shadow-none [&>*+*]:border-line [&>*+*]:border-t [&>:first-child]:rounded-t-card [&>:last-child]:rounded-b-card';
