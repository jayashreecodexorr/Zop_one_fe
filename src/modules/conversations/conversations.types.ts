import type { MessageAttachment } from '@/shared/types/attachment.types';
import type { Channel, MessageChannel, MessageStatus } from '@/shared/types/common.types';
import type { PaginatedList } from '@/shared/types/pagination.types';

export type ConversationTab = 'all' | 'unread' | 'mine' | 'assigned';
/** Closed: the salesperson finished the talk; a new message from the customer opens it again. */
export type ConversationState = 'open' | 'closed';
export type ChannelFilter = 'all' | Channel;
type MessageDirection = 'incoming' | 'outgoing';

export interface ConversationSummary {
  id: string;
  lead_id: string;
  name: string;
  last_message: string;
  /** Where the customer came from, for example "Meta Ads". */
  source: string;
  campaign: string | null;
  channel: Channel;
  last_message_at: string;
  unread_count: number;
  is_closed: boolean;
}

export interface ConversationList extends PaginatedList<ConversationSummary> {
  counts: Record<Exclude<ConversationTab, 'assigned'> | ConversationState, number>;
}

export interface ConversationListArgs {
  state: ConversationState;
  tab: ConversationTab;
  /** Id of the user; only with the tab "assigned". */
  owner?: string;
  search?: string;
  channel?: Channel;
}

interface TimelineBase {
  id: string;
  at: string;
}

interface SystemEvent extends TimelineBase {
  type: 'system';
  title: string;
  description: string;
}

/** A vehicle of the inventory as the customer sees it in a message. */
export interface MessageVehicle {
  id: string;
  name: string;
  price: number;
  /** Null without a photo. */
  image_url: string | null;
}

export interface MessageEvent extends TimelineBase {
  type: 'message';
  direction: MessageDirection;
  channel: MessageChannel;
  author: string;
  /** Empty when only files were sent. */
  text: string;
  attachments: MessageAttachment[];
  /** Of an email only. */
  subject?: string | null;
  /** The vehicles the message is about, with the price of that day. */
  vehicles?: MessageVehicle[];
  /** Of an outgoing message: sent, delivered or read from the provider (sending and failed only in the browser). */
  status: MessageStatus;
}

export interface CallEvent extends TimelineBase {
  type: 'call';
  direction: MessageDirection;
  agent: string;
  outcome: string;
  duration_seconds: number;
  /** A link the browser can play; null when the call was not recorded. */
  recording_url: string | null;
}

interface AppointmentEvent extends TimelineBase {
  type: 'appointment';
  starts_at: string;
  purpose: string;
  booked_by: string;
}

/** A note of the lead (GET /leads/:id/notes); id is the note's id. */
export interface NoteEvent extends TimelineBase {
  type: 'note';
  author: string;
  text: string;
  is_pinned: boolean;
}

export type TimelineEvent = SystemEvent | MessageEvent | CallEvent | AppointmentEvent | NoteEvent;

export type MessageList = PaginatedList<TimelineEvent>;

export interface MessageListArgs {
  conversation_id: string;
  channel?: Channel;
}

/** Sent as multipart/form-data, with one `files` field for every file. */
/** Body of PATCH /conversations/:id. */
export interface ConversationStateDto {
  is_closed: boolean;
}

/** Whose name the customer sees: the user's or the dealership's. */
export type SendAs = 'me' | 'dealership';

/** The box above the composer: emojis or message templates. */
export type ComposerPopover = 'emoji' | 'template';

/** Multipart body of POST /conversations/:id/messages; the vehicles go as one `vehicle_ids` for each. */
interface SendMessageDto {
  channel: MessageChannel;
  /** Sent with an email only. */
  subject: string;
  text: string;
  vehicles: MessageVehicle[];
  files: File[];
  send_as: SendAs;
}

/**
 * A saved message from GET /message-templates. {firstName} (the customer) and {agentName} (the
 * user) are filled in by the page before the user sends it.
 */
export interface MessageTemplate {
  id: string;
  name: string;
  text: string;
}

export interface SendMessageArgs extends SendMessageDto {
  conversation_id: string;
}

export interface TimelineDay {
  heading: string;
  events: TimelineEvent[];
}
