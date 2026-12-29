import type { SelectOption } from '@/shared/types/common.types';
import type { InquiryType, LeadDetail } from '../../leads.types';
import type { ClosedStatus, CloseLeadConfig, DetailTab, LeadAction } from './lead-detail.types';

export const DETAIL_TABS: readonly SelectOption<DetailTab>[] = [
  { value: 'conversation', label: 'Conversation' },
  { value: 'inquiries', label: 'Inquiries' },
  { value: 'vehicles', label: 'Vehicles' },
  { value: 'credit', label: 'Credit application' },
  { value: 'appraisals', label: 'Appraisals' },
  { value: 'tasks', label: 'Tasks' },
  { value: 'notes', label: 'Notes' },
  { value: 'activity', label: 'Activity' },
];

export const DETAIL_TEXT = {
  TABS: 'Lead sections',
  SOURCE: 'Lead Source',
  CAMPAIGN: 'Campaign',
  ACTIONS: 'More actions',
  HEADER_STATUS: 'Status of this lead',
  LEAD: 'Lead',
  STATUS_SAVED: 'Lead status saved.',
  NEW_LEAD_FOR_CUSTOMER: 'New lead for this customer',
  MARK_SOLD: 'Mark as Sold',
  NEXT_ACTION: 'Next Action',
  NEXT_ACTION_MENU: 'Next action options',
  NO_NEXT_ACTION: 'No next action planned.',
  CHANGE_ASSIGNED: 'Change assigned people',
  PINNED_NOTE: 'Pinned Note',
  EDIT_NOTE: 'Edit pinned note',
  VEHICLE_INTEREST: 'Vehicle Interest',
  PRIMARY: 'Primary',
  STOCK: 'Stock #',
  KILOMETRES: 'km',
  NOT_IN_STOCK: 'Not in stock',
  QUOTE: 'Quote',
  ADD_VEHICLE: 'Add Vehicle',
  NO_VEHICLES: 'No vehicles on this lead yet.',
  VIEW_VEHICLE: 'View in inventory',
  SET_PRIMARY: 'Set as primary',
  REMOVE_VEHICLE: 'Remove',
  PRIMARY_SAVED: 'Primary vehicle saved.',
  VEHICLE_REMOVED: 'Vehicle removed from the lead.',
  LOG: 'Log',
  VIEW_ALL: 'View All',
  NEW: 'New',
  STATUS_CHANGED: 'Status changed',
  ASSIGNED: 'Assigned to',
  NOTE_PINNED: 'Note pinned',
  JOURNEY: 'Journey moved to',
  REASSIGN: 'Reassign lead',
  REASSIGN_TO: 'Sales rep',
  REASSIGN_BDC: 'BDC agent',
  NO_BDC: 'None',
  REASSIGNED: 'Lead reassigned.',
  REASON: 'Reason',
  SAVE: 'Save',
} as const;

/** A closed lead can only be edited; new interest of its customer becomes a new lead. */
export const CLOSED_LEAD_ACTIONS: readonly LeadAction[] = ['Edit Lead'];

export const LEAD_ACTIONS: readonly LeadAction[] = [
  'Edit Lead',
  'Reassign',
  'Mark as Lost',
  'Mark as Junk',
];

export const tabCounts = (lead: LeadDetail): Partial<Record<DetailTab, number>> => ({
  inquiries: lead.inquiries_count,
  vehicles: lead.vehicles.length,
  tasks: lead.tasks_count,
  notes: lead.notes_count,
});

/** Title, button, reasons and message of closing a lead as lost or junk. */
export const CLOSE_LEAD: Readonly<Record<ClosedStatus, CloseLeadConfig>> = {
  lost: {
    title: 'Mark as Lost',
    text: 'The customer was real but will not buy from you now.',
    reasons: [
      'Bought elsewhere',
      'Price too high',
      'Not interested anymore',
      'No response',
      'Other',
    ],
    done: 'Lead marked as lost.',
  },
  junk: {
    title: 'Mark as Junk',
    text: 'The lead is not a real customer. It is kept, but hidden from the lead lists.',
    reasons: ['Spam', 'Wrong number or email', 'Test lead', 'Duplicate'],
    done: 'Lead marked as junk.',
  },
};

export const NOTE_MAX_LENGTH = 1000;

export const INQUIRY_TYPE_LABELS: Readonly<Record<InquiryType, string>> = {
  availability: 'Availability',
  price: 'Price',
  finance: 'Finance',
  trade: 'Trade-in',
  only_sell: 'Sell only',
  test_drive: 'Test drive',
  general: 'General',
};

export const INQUIRY_TYPE_OPTIONS: readonly SelectOption<InquiryType>[] = [
  { value: 'availability', label: INQUIRY_TYPE_LABELS.availability },
  { value: 'price', label: INQUIRY_TYPE_LABELS.price },
  { value: 'finance', label: INQUIRY_TYPE_LABELS.finance },
  { value: 'trade', label: INQUIRY_TYPE_LABELS.trade },
  { value: 'only_sell', label: INQUIRY_TYPE_LABELS.only_sell },
  { value: 'test_drive', label: INQUIRY_TYPE_LABELS.test_drive },
  { value: 'general', label: INQUIRY_TYPE_LABELS.general },
];

export const INQUIRY_TEXT = {
  ADD: 'Add Inquiry',
  SOURCE: 'Source',
  TYPE: 'Asked about',
  VEHICLE: 'Vehicle',
  CHOOSE: 'Not given',
  RECEIVED_AT: 'Received',
  MESSAGE: 'Message',
  PLACEHOLDER: 'What did the customer ask?',
  ADDED: 'Inquiry added.',
} as const;

export const NOTES_TEXT = {
  NOTES: 'Notes',
  ADD: 'Add Note',
  EDIT: 'Edit note',
  NOTE: 'Note',
  PLACEHOLDER: 'Write a note for the team. Use @name to mention someone.',
  PIN: 'Pin this note on the lead',
  PIN_NOTE: 'Pin note',
  UNPIN_NOTE: 'Unpin note',
  PINNED: 'Pinned',
  SAVE: 'Save',
  SAVED: 'Note saved.',
  ADDED: 'Note added.',
  PIN_SAVED: 'Note pinned.',
  UNPIN_SAVED: 'Note unpinned.',
  EMPTY: 'No notes on this lead yet.',
  REQUIRED: 'Write the note first',
  INQUIRIES: 'Inquiries',
  NO_INQUIRIES: 'No inquiries on this lead.',
  NO_MESSAGE: 'No message sent with this inquiry.',
  JOURNEY: 'Sales journey',
} as const;
