import type { SelectOption } from '@/shared/types/common.types';
import type { LeadEvent, LeadStatus, NextActionType } from '../../leads.types';
import type { AppointmentAction, NextActionMenuAction, NextChoice } from './lead-detail.types';

const CLOSED_STATUSES: readonly LeadStatus[] = [
  'sold',
  'acquired',
  'lost',
  'junk',
  'junk_lead',
  'bought_elsewhere',
];

/** Closed leads have no appointments, visits or next actions any more. */
export const isOpenLead = (status: LeadStatus): boolean => !CLOSED_STATUSES.includes(status);

/** An appointment whose time passed while the customer was not checked in. */
export const isMissedTime = (iso: string): boolean => new Date(iso).getTime() < Date.now();

export const NEXT_ACTION_TYPES: readonly SelectOption<NextActionType>[] = [
  { value: 'call', label: 'Call' },
  { value: 'message', label: 'Message' },
  { value: 'email', label: 'Email' },
  { value: 'task', label: 'Task' },
];

/** The choices of the done dialog. */
export const NEXT_CHOICES: readonly SelectOption<NextChoice>[] = [
  ...NEXT_ACTION_TYPES,
  { value: 'appointment', label: 'Book appointment' },
  { value: 'nothing', label: 'Nothing for now' },
];

export const NEXT_ACTION_ACTIONS: readonly NextActionMenuAction[] = ['Edit', 'Delete'];

export const APPOINTMENT_PURPOSES: readonly SelectOption<string>[] = [
  'Test Drive',
  'Showroom Visit',
  'Finance Meeting',
  'Delivery',
].map((value) => ({ value, label: value }));

export const LEAD_EVENTS: Readonly<Record<LeadEvent, string>> = {
  action_done: 'Done',
  appointment_booked: 'Appointment booked',
  appointment_confirmed: 'Appointment confirmed',
  appointment_cancelled: 'Appointment cancelled',
  no_show: 'No show',
  checked_in: 'Checked in to the showroom',
  checked_out: 'Left the showroom',
  next_action_saved: 'Next action set',
  next_action_removed: 'Next action removed',
  appointment_moved: 'Appointment moved',
  edited: 'Lead edited',
  profile_updated: 'Deal details updated',
  flagged: 'Flagged',
  unflagged: 'Flag removed',
  items_requested: 'Documents requested',
  item_status: 'Document',
  import_updated: 'Updated by an import',
  note_added: 'Note added',
  note_edited: 'Note edited',
  note_unpinned: 'Note unpinned',
  task_added: 'Task added',
  task_done: 'Task done',
  message_sent: 'Message sent',
  conversation_closed: 'Conversation closed',
  conversation_reopened: 'Conversation opened',
  call_logged: 'Call',
  quote_saved: 'Quote saved',
  quote_sent: 'Quote sent',
  bdc_reassigned: 'BDC call given to',
};

export const NEXT_ACTION_TEXT = {
  SET: 'Set next action',
  DONE_TITLE: 'Done! What is next?',
  DONE: 'Done:',
  DONE_HINT: 'Pick the next step with this customer.',
  NEXT_STEP: 'Next step',
  NOTHING_HINT: 'The lead stays without a next action. Set one later from the card.',
  EDIT_TITLE: 'Edit next action',
  TYPE: 'Type',
  TITLE: 'What to do',
  TITLE_PLACEHOLDER: 'For example: Follow-up call',
  DUE_AT: 'Due',
  SAVE: 'Save',
  SAVED: 'Next action saved.',
  DELETED: 'Next action removed.',
  RESCHEDULE: 'Reschedule',
} as const;

export const APPOINTMENT_TEXT = {
  TITLE: 'Appointment',
  MENU: 'Appointment options',
  NONE: 'No appointment booked.',
  BOOK: 'Book Appointment',
  RESCHEDULE: 'Reschedule appointment',
  PURPOSE: 'Purpose',
  STARTS_AT: 'Date and time',
  CONFIRMED: 'Confirmed',
  NOT_CONFIRMED: 'Not confirmed',
  BOOKED: 'Appointment booked. A call to confirm it is the next action.',
  CONFIRM_HINT: 'A call to confirm it becomes the next action, a day before.',
  MISSED: 'Time passed',
} as const;

export const APPOINTMENT_ACTIONS: readonly AppointmentAction[] = [
  'Confirm',
  'Reschedule',
  'No show',
  'Cancel',
];

/** Message after each appointment action that is saved without a dialog. */
export const APPOINTMENT_DONE: Readonly<Record<Exclude<AppointmentAction, 'Reschedule'>, string>> =
  {
    Confirm: 'Appointment confirmed.',
    'No show': 'Marked as no show. A call to rebook is the next action.',
    Cancel: 'Appointment cancelled.',
  };

export const VISIT_TEXT = {
  CHECK_IN: 'Check in',
  CHECK_OUT: 'Check out',
  IN_SHOWROOM: 'In showroom',
  CHECKED_IN: 'Customer checked in. The lead is in the showroom list.',
  CHECK_OUT_TITLE: 'Customer left without buying',
  CHECK_OUT_HINT: 'The lead moves to Be Back, with a call to bring the customer back.',
  HAD_TEST_DRIVE: 'Took a test drive',
  GOT_NUMBERS: 'Saw the numbers (price or quote)',
  CALL_BACK_AT: 'Be-back call on',
  CHECKED_OUT: 'Lead moved to Be Back.',
} as const;

export const SOLD_TEXT = {
  TITLE: 'Mark as Sold',
  HINT: 'The lead is closed as sold with its primary vehicle, and the DMS makes the deal. It cannot change after this.',
  DONE: 'Lead marked as sold.',
} as const;

export const ASSIGN_TEXT = {
  TITLE: 'Assign lead',
  TO: 'Salesperson',
  CHOOSE: 'Choose a salesperson',
  SUBMIT: 'Assign',
  DONE: 'Lead assigned.',
} as const;
