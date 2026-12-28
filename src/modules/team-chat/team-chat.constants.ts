import { AtSign, BadgeDollarSign, CalendarCheck, MessageSquareText, UserPlus } from 'lucide-react';
import { DOCUMENT_TYPES } from '@/shared/constants/attachment.constants';
import type {
  NotificationFilterOption,
  NotificationKind,
  NotificationKindConfig,
} from './team-chat.types';

export const CHAT_TEXT = {
  CHANNELS: 'Channels',
  SEARCH_CHATS: 'Search chats',
  NO_CHATS: 'No chats found',
  NEW_CHANNEL: 'New channel',
  NEW_DIRECT: 'New direct message',
  CHANNEL_NAME: 'Channel name',
  CHANNEL_PLACEHOLDER: 'brampton-service',
  DESCRIPTION: 'Description',
  MEMBERS: 'Members',
  MEMBER_COUNT: (count: number) => `${count} member${count === 1 ? '' : 's'}`,
  NAME_REQUIRED: 'Enter a channel name',
  CREATE: 'Create',
  CREATED: 'Channel created',
  CHOOSE_PERSON: 'Choose a person',
  NOBODY_LEFT: 'Everyone is already in this channel.',
  SEARCH_CHANNEL: 'Search in this channel',
  PINNED: 'Pinned',
  NO_PINNED: 'Nothing pinned yet.',
  TODAY: 'Today',
  YESTERDAY: 'Yesterday',
  IS_TYPING: 'is typing…',
  ARE_TYPING: 'are typing…',
  REPLIES: 'replies',
  REPLY: 'reply',
  HIDE_REPLIES: 'Hide replies',
  RETRY: 'Retry',
  REACT: 'Add a reaction',
  MENTION: 'Mention someone',
  LINK_LEAD: 'Share a lead',
  SEARCH_LEADS: 'Search leads',
  REMOVE_LEAD: 'Remove the lead',
  NO_MATCH: 'No messages match.',
  OFFLINE: 'Offline',
  DIRECT: 'Direct messages',
  ONLINE: 'Online',
  MESSAGE: 'Message',
  PLACEHOLDER: 'Write a message…',
  SEND: 'Send',
  EMPTY: 'No messages yet. Say hello!',
  NOTIFICATIONS: 'Notifications',
  FILTERS: 'Notification filter',
  MARK_ALL: 'Mark all read',
  NO_NOTIFICATIONS: 'You are all caught up.',
  VIEW_ALL: 'Open Team Chat',
  ATTACH: 'Attach a file',
  IMAGE: 'Send an image',
  EMOJI: 'Emoji',
  RECORD: 'Record a voice note',
  STOP: 'Stop and add the voice note',
  CANCEL_RECORDING: 'Cancel the voice note',
  RECORDING: 'Recording',
  MIC_BLOCKED: 'Allow the microphone in the browser to record a voice note.',
  TOO_MANY: 'You can send up to 5 files in one message.',
  TOO_BIG: 'is larger than 10 MB.',
  WRONG_TYPE: 'cannot be sent. Use images, PDF, Word, Excel or a voice note.',
} as const;

export const MAX_CHAT_FILES = 5;
export const MAX_CHAT_FILE_SIZE = 10 * 1024 * 1024;
/** A voice note stops by itself after 2 minutes. */
export const MAX_VOICE_SECONDS = 120;

export const CHAT_IMAGE_TYPES: readonly string[] = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
];
export const CHAT_DOCUMENT_TYPES = DOCUMENT_TYPES;

export const NOTIFICATION_FILTERS: readonly NotificationFilterOption[] = [
  { value: 'all', label: 'All' },
  { value: 'mentions', label: 'Mentions' },
  { value: 'leads', label: 'Leads' },
];

export const NOTIFICATION_KINDS: Readonly<Record<NotificationKind, NotificationKindConfig>> = {
  mention: { icon: AtSign, tone: 'bg-tint text-primary' },
  lead_assigned: { icon: UserPlus, tone: 'bg-sky-50 text-sky-700' },
  sms_reply: { icon: MessageSquareText, tone: 'bg-emerald-50 text-emerald-700' },
  deal_created: { icon: BadgeDollarSign, tone: 'bg-amber-50 text-amber-700' },
  appointment_confirmed: { icon: CalendarCheck, tone: 'bg-violet-50 text-violet-700' },
};

export const FIRST_CHANNEL = 'brampton-sales';

/** Quick reactions offered on a message. */
export const QUICK_REACTIONS = ['👍', '🎉', '✅', '👀'] as const;
