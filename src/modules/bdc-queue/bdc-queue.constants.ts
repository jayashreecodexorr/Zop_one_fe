import type { TableHeader } from '@/shared/components/ui/ui.types';
import type { SelectOption } from '@/shared/types/common.types';
import type { OutcomeOption, QueueFilter, QueueReason, QueueReasonConfig } from './bdc-queue.types';

export const QUEUE_TEXT = {
  MY_QUEUE: 'My queue',
  TEAM_QUEUE: 'BDC queue',
  FILTERS: 'Queue filter',
  LEAD: 'Lead',
  OF: 'of',
  SKIP: 'Skip',
  VEHICLE: 'Vehicle interest',
  INQUIRY: 'Inquiry',
  ASSIGNED: 'Assigned to',
  UNASSIGNED: 'Unassigned',
  CALL: 'Call now',
  SMS: 'Send SMS',
  EMAIL: 'Send Email',
  BOOK: 'Book Appointment',
  TEMPLATE: 'Suggested SMS',
  COPY: 'Copy',
  COPIED: 'Copied',
  OUTCOME: 'Outcome',
  PREVIOUS: 'Previous',
  DONE: 'Done, next lead',
  PICK_OUTCOME: 'Choose an outcome first',
  SAVED: 'Outcome saved',
  EMPTY: 'The queue is empty. Nice work!',
  TRY: 'try',
  RETRY_AT: 'Retry',
  READ_ONLY: 'You watch the queue; the BDC team works it.',
  CUSTOMER: 'Customer',
  REASON: 'Reason',
  WAITING: 'Waiting since',
  WORKER: 'In queue of',
  ATTEMPT: 'Attempt',
  ACTION: 'Action',
  REASSIGN: 'Reassign',
  REASSIGN_TITLE: 'Reassign queue lead',
  REASSIGN_TO: 'Give to',
  REASSIGNED: 'Lead reassigned',
} as const;

export const QUEUE_REASONS: Readonly<Record<QueueReason, QueueReasonConfig>> = {
  new: { label: 'New', tone: 'primary' },
  retry: { label: 'Retry', tone: 'info' },
  overdue: { label: 'Overdue', tone: 'danger' },
  stale: { label: 'Stale', tone: 'warning' },
  today: { label: 'Today', tone: 'success' },
};

export const QUEUE_FILTERS: readonly SelectOption<QueueFilter>[] = [
  { value: 'all', label: 'All' },
  { value: 'new', label: 'New' },
  { value: 'retry', label: 'Retry' },
  { value: 'overdue', label: 'Overdue' },
];

export const OUTCOMES: readonly OutcomeOption[] = [
  { value: 'reached', label: 'Reached' },
  { value: 'no_answer', label: 'No answer' },
  { value: 'voicemail', label: 'Left voicemail' },
  { value: 'booked', label: 'Appointment booked' },
  { value: 'wrong_number', label: 'Wrong number' },
  { value: 'not_interested', label: 'Not interested' },
];

export const MONITOR_HEADERS: readonly TableHeader<never>[] = [
  { label: QUEUE_TEXT.CUSTOMER },
  { label: QUEUE_TEXT.REASON },
  { label: QUEUE_TEXT.WAITING },
  { label: QUEUE_TEXT.ATTEMPT },
  { label: QUEUE_TEXT.WORKER },
  { label: QUEUE_TEXT.ACTION },
];

/** The text of the suggested SMS; the parts in braces are filled in. */
export const SMS_TEMPLATE =
  'Hi {first}, this is {agent} from {location}. Thanks for your interest in the {vehicle}! Is today or tomorrow better for a quick call or a test drive?';
