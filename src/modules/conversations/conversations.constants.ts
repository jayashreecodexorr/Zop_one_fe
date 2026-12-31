import type { DetailTab } from '@/modules/leads';
import { CHANNEL_OPTIONS } from '@/shared/constants/channels.constants';
import type { SelectOption } from '@/shared/types/common.types';
import type { ChannelFilter, ConversationTab } from './conversations.types';

export const DEFAULT_TAB: ConversationTab = 'all';

export const CONVERSATION_STATES = [
  { value: 'open', label: 'Open' },
  { value: 'closed', label: 'Closed' },
] as const;

/** "Assigned" is a select next to these tabs. */
export const CONVERSATION_TABS = [
  { value: 'all', label: 'All' },
  { value: 'unread', label: 'Unread' },
  { value: 'mine', label: 'Mine' },
] as const;

export const INBOX_LEAD_TABS: readonly SelectOption<DetailTab>[] = [
  { value: 'conversation', label: 'Conversation' },
  { value: 'journey', label: 'Journey' },
  { value: 'vehicles', label: 'Vehicles' },
  { value: 'tasks', label: 'Tasks' },
  { value: 'notes', label: 'Notes' },
];

export const CALL_ACTIONS = ['Call Back', 'Add Note'] as const;

export const CHANNEL_FILTERS: readonly SelectOption<ChannelFilter>[] = [
  { value: 'all', label: 'All' },
  ...CHANNEL_OPTIONS,
];

export const CONVERSATION_TEXT = {
  INBOX: 'Inbox',
  SEARCH_PLACEHOLDER: 'Search',
  TABS: 'Inbox lists',
  SEARCH_INBOX_PLACEHOLDER: 'Search conversations...',
  SEARCH_INBOX: 'Search conversations',
  FILTER: 'All channels',
  EMPTY_INBOX: 'No conversations found',
  CHANNELS: 'Channels',
  SEARCH: 'Search in conversation',
  FILTERS: 'More filters',
  SHOW: 'Show',
  SUBJECT: 'Subject',
  VEHICLES: 'Vehicles for this message',
  SEARCH_VEHICLES: 'Search inventory',
  NO_VEHICLES: 'No vehicles found',
  INTERESTED: 'Interested',
  EMPTY: 'No messages found',
  BACK: 'Back to inbox',
  OUTGOING_CALL: 'Outgoing call',
  INCOMING_CALL: 'Incoming call',
  PLAY: 'Play recording',
  APPOINTMENT_BOOKED: 'Appointment booked',
  BY: 'By',
  INTERNAL_NOTE: 'Internal Note',
  CHANNEL: 'Channel',
  NOT_SENT_RETRY: 'Retry',
  MESSAGE: 'Type a message to',
  ATTACH: 'Attach file',
  IMAGE: 'Add image',
  EMOJI: 'Add emoji',
  SEND: 'Send',
  SALES_JOURNEY: 'Sales journey',
  STATES: 'Open or closed conversations',
  OPEN_LEAD: 'Open Lead',
  HIDE_PANEL: 'Hide lead details',
  SHOW_PANEL: 'Show lead details',
  STATUS: 'Status of this lead',
  STATUS_SAVED: 'Lead status saved.',
  ASSIGNED: 'Assigned',
  CALL_ACTIONS: 'Call options',
  UNPIN: 'Unpin note',
  PIN: 'Pin note',
  CALL_BACK_TITLE: 'Call back',
  CALL_BACK_SAVED: 'Call back set as the next action.',
  TEMPLATE: 'Use a template',
  SEND_AS: 'Send as',
  TEMPLATES: 'Message templates',
  NO_TEMPLATES: 'No templates yet.',
} as const;

export const SUBJECT_MAX = 255;

/** Vehicles shown at once above the message box; the search finds the others. */
export const CHAT_VEHICLES_LIMIT = 10;

/** The biggest page the API sends; loading older pages while scrolling comes later. */
export const CONVERSATION_PAGE_SIZE = 100;
