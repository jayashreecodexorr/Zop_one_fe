import type { TableHeader } from '@/shared/components/ui/ui.types';
import type { CallFilterOption, CallStatus, CallStatusConfig } from './calls.types';

export const CALLS_TEXT = {
  TODAY: 'Calls today',
  INBOUND: 'Inbound',
  MISSED: 'Missed',
  AVG_TALK: 'Avg talk',
  FILTERS: 'Call filter',
  CALLER: 'Customer',
  DIRECTION: 'Direction',
  OUTBOUND: 'Outbound',
  DURATION: 'Duration',
  WHEN: 'When',
  OUTCOME: 'Outcome',
  AGENT: 'Agent',
  ACTION: 'Action',
  CALL_BACK: 'Call back',
  UNKNOWN: 'Unknown caller',
  EMPTY: 'No calls yet.',
  ACTIVE: 'Call in progress',
  MUTE: 'Mute',
  HOLD: 'Hold',
  TRANSFER: 'Transfer',
  END: 'End call',
  NOTES: 'Call notes',
  NOTES_PLACEHOLDER: 'What did the customer say?',
  ENDED: 'Call saved',
  DIALER: 'Dialer',
  NUMBER: 'Phone number',
  CALL: 'Call',
  CALLING: 'Calling',
  DELETE: 'Delete digit',
} as const;

export const CALL_STATUSES: Readonly<Record<CallStatus, CallStatusConfig>> = {
  in_progress: { label: 'In progress', tone: 'primary' },
  completed: { label: 'Completed', tone: 'success' },
  missed: { label: 'Missed', tone: 'danger' },
  voicemail: { label: 'Voicemail', tone: 'warning' },
};

export const CALL_FILTERS: readonly CallFilterOption[] = [
  { value: 'all', label: 'All' },
  { value: 'inbound', label: 'Inbound' },
  { value: 'outbound', label: 'Outbound' },
  { value: 'missed', label: 'Missed' },
];

export const CALL_HEADERS: readonly TableHeader<never>[] = [
  { label: CALLS_TEXT.CALLER },
  { label: CALLS_TEXT.DIRECTION },
  { label: CALLS_TEXT.DURATION },
  { label: CALLS_TEXT.OUTCOME },
  { label: CALLS_TEXT.AGENT },
  { label: CALLS_TEXT.WHEN },
  { label: CALLS_TEXT.ACTION },
];

export const KEYPAD = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'] as const;
