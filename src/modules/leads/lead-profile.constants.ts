import type { LabelledTone, SelectOption } from '@/shared/types/common.types';
import type {
  CustomerKind,
  ProfileAmountField,
  Engagement,
  PaymentFrequency,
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
  today: 'Today',
  this_week: 'This week',
  this_month: 'This month',
  three_months: 'Within 3 months',
  later: 'Later',
  undecided: 'Undecided',
  browsing: 'Just browsing',
};

export const TIMEFRAME_OPTIONS: readonly SelectOption<Timeframe>[] = (
  ['today', 'this_week', 'this_month', 'three_months', 'later', 'undecided', 'browsing'] as const
).map((value) => ({ value, label: TIMEFRAMES[value] }));

/** New leads ask for the payment goal per month; a lead from a partner may have another period. */
export const DEFAULT_FREQUENCY: PaymentFrequency = 'monthly';

export const PAYMENT_PERIODS: Readonly<Record<PaymentFrequency, string>> = {
  weekly: 'per week',
  bi_weekly: 'every 2 weeks',
  monthly: 'per month',
};

/** The amount fields of the lead details, in the order of the forms. */
export const PROFILE_AMOUNTS: readonly ProfileAmountField[] = [
  { key: 'budget_min', label: 'Budget from ($)' },
  { key: 'budget_max', label: 'Budget to ($)' },
  { key: 'payment_goal', label: 'Payment goal ($)' },
  { key: 'max_down_payment', label: 'Down payment ($)' },
];

/** A typed amount in dollars; empty is not known (null). */
export const amountOf = (text: string): number | null => {
  const value = Number(text.replaceAll(',', ''));
  return text.trim() === '' || Number.isNaN(value) ? null : value;
};

export const REQUESTED_ITEMS: Readonly<Record<RequestedItemKey, string>> = {
  drivers_license: "Driver's license",
  insurance: 'Proof of insurance',
  proof_of_income: 'Proof of income (pay stub)',
  trade_payoff: 'Trade payoff',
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
  PAYMENT_GOAL: 'Payment goal',
  DOWN_PAYMENT: 'Down payment',
  TIMEFRAME: 'Timeframe',
  NOT_SET: '—',
  SCORE: 'Score',
  SOFT_PULL: 'Soft Pull',
  HARD_PULL: 'Hard Pull',
  TRADE: 'Trade Information',
  NO_TRADE: 'No trade-in.',
  TRADE_VALUE: 'Trade value',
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
  REQUESTING: 'Sending request',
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
  'rounded-card bg-panel flex flex-col *:rounded-none *:border-0 *:bg-transparent [&>*+*]:border-line [&>*+*]:border-t [&>:first-child]:rounded-t-card [&>:last-child]:rounded-b-card';
