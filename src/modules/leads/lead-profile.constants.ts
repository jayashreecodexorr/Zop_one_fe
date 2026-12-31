import type { LabelledTone, SelectOption, Tone } from '@/shared/types/common.types';
import type {
  ConversationState,
  ProfileAmountField,
  Engagement,
  PaymentFrequency,
  RequestedItemStatus,
  RequestedStatus,
} from './lead-profile.types';

export const ENGAGEMENTS: Readonly<Record<Engagement, LabelledTone>> = {
  engaged: { label: 'Engaged', tone: 'success' },
  attempted: { label: 'Attempted', tone: 'warning' },
  no_contact: { label: 'No contact', tone: 'neutral' },
};

/** New leads ask for the payment goal per month; a lead from a partner may have another period. */
export const DEFAULT_FREQUENCY: PaymentFrequency = 'monthly';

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

export const CONVERSATION_STATES: readonly SelectOption<ConversationState>[] = [
  { value: 'open', label: 'Open' },
  { value: 'closed', label: 'Closed' },
];

/** The customer has done their part. */
export const FULFILLED_ITEMS: readonly RequestedItemStatus[] = ['received', 'verified'];

/** Statuses that need a reason. */
export const ITEMS_WITH_REASON: readonly RequestedItemStatus[] = ['rejected', 'waived'];

export const SOCIAL_ID_MAX = 128;

export const ITEM_REASON_MAX = 500;

export const ITEM_TONES: Readonly<Record<RequestedStatus, Tone>> = {
  requested: 'warning',
  received: 'success',
  verified: 'success',
  rejected: 'danger',
  waived: 'neutral',
};

export const PROFILE_TEXT = {
  DETAILS: 'Lead Details',
  EDIT: 'Edit',
  EDIT_TITLE: 'Edit lead details',
  SAVE: 'Save',
  SAVED: 'Lead details saved.',
  TYPE: 'Lead type',
  PURCHASE: 'Purchase type',
  BUDGET: 'Budget',
  PAYMENT_GOAL: 'Payment goal',
  DOWN_PAYMENT: 'Down payment',
  TIMEFRAME: 'Timeframe',
  BIWEEKLY: 'Max bi-weekly',
  COSIGNER: 'Co-signer',
  STORE_VISIT: 'Store visit',
  PREFERRED: 'Contact by',
  LANGUAGE: 'Language',
  OPT_OUT: 'Marketing',
  NO_EMAIL: 'no emails',
  NO_SMS: 'no SMS',
  LAST_CONTACT: 'Last contact',
  BE_BACK: 'Be back',
  SOCIAL_ID: 'Social lead ID',
  CONVERSATION: 'Conversation',
  CONVERSATION_SAVED: 'Conversation saved.',
  MESSAGE: 'Original message',
  FREQUENCY: 'Payment frequency',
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
  ITEM_TITLE: 'Change document',
  ITEM_STATUS: 'Status',
  ITEM_CHANGE: 'Change status, due date or reason',
  ITEM_DUE: 'Due date',
  ITEM_REASON: 'Reason',
  ITEM_SAVED: 'Document saved.',
  DUE: 'Due',
  MARK_RECEIVED: 'Mark as received',
  RECEIVED: 'Received',
  MARKED_RECEIVED: 'Marked as received.',
  NOTHING_TO_REQUEST: 'Every item of the list is received or already requested.',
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
  ITEM_ON_LEAD: 'This document is already received or requested.',
  ADD_ITEM: 'Add another document',
  CHOOSE_ITEM: 'Search or type a new one',
} as const;

/** Several cards in one box: the box has the border, a line splits the cards inside it. */
export const CARD_GROUP =
  'rounded-card bg-panel flex flex-col *:rounded-none *:border-0 *:bg-transparent [&>*+*]:border-line [&>*+*]:border-t [&>:first-child]:rounded-t-card [&>:last-child]:rounded-b-card';
