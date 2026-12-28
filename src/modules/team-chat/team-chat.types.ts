import type { LucideIcon } from 'lucide-react';
import type { MessageAttachment } from '@/shared/types/attachment.types';
import type { MessageStatus, SelectOption } from '@/shared/types/common.types';
import type { UserSummary } from '@/shared/types/user.types';

type ChannelKind = 'channel' | 'direct';

/** A channel of the team, or a direct chat with one person. */
export interface ChatChannel {
  id: string;
  kind: ChannelKind;
  /** "brampton-sales", or the person's name for a direct chat. */
  name: string;
  unread: number;
  /** The other person of a direct chat. */
  person: UserSummary | null;
  is_online: boolean;
  /** What the channel is for; empty for a direct chat. */
  description: string;
  member_count: number;
  /** A muted channel shows no unread badge and sends no notification. */
  is_muted: boolean;
}

/** owner made the channel; owner and admin may add members. */
type ChannelRole = 'owner' | 'admin' | 'member';

interface ChannelMember {
  user: UserSummary;
  is_online: boolean;
  role: ChannelRole;
}

/** A lead shared in the channel, newest first. */
interface SharedLead {
  lead_id: string;
  name: string;
  stage: string;
}

/** Response of GET /team-chat/channels/:id: the Channel details panel. */
export interface ChannelDetail extends ChatChannel {
  created_by: UserSummary | null;
  created_at: string;
  members: ChannelMember[];
  pinned: ChatMessage[];
  leads: SharedLead[];
  /** People writing right now; filled by the live connection later, by the mock for now. */
  typing: UserSummary[];
}

/** Someone the user can message, from GET /team-chat/people. */
export interface ChatPerson {
  user: UserSummary;
  is_online: boolean;
}

/** A lead shared in a message, shown as a card. */
export interface LinkedLead {
  lead_id: string;
  name: string;
  vehicle: string;
  stage: string;
  amount: number | null;
}

export interface ChatMessage {
  id: string;
  channel_id: string;
  author: UserSummary;
  text: string;
  sent_at: string;
  lead: LinkedLead | null;
  /** Images, files and voice notes. */
  attachments: MessageAttachment[];
  reactions: ChatReaction[];
  /** Answers in its thread, from GET /team-chat/messages/:id/replies. */
  reply_count: number;
  is_pinned: boolean;
  /**
   * Of your own message: sent, delivered (to everyone in the chat) or read (by everyone). sending
   * and failed only live in the browser.
   */
  status: MessageStatus;
}

export interface MessageDay {
  label: string;
  messages: ChatMessage[];
}

interface ChatReaction {
  emoji: string;
  count: number;
  /** True when the user reacted with it; a click takes it back. */
  is_mine: boolean;
}

/** Body of POST /team-chat/messages/:id/reactions: adds the emoji, or takes the user's back. */
export interface ReactDto {
  emoji: string;
}

export interface ReactArgs extends ReactDto {
  message_id: string;
  channel_id: string;
}

/**
 * Multipart body of POST /team-chat/channels/:id/messages: `text` (empty with only files) and up to
 * 5 `files` (images, PDF, Word, Excel, voice notes; 10 MB each).
 */
export interface SendChatArgs {
  channel_id: string;
  text: string;
  files: File[];
  /** Shares this lead as a card; sent as `leadId`. */
  lead_id: string | null;
}

/** Body of POST /team-chat/channels: the user becomes its owner. */
export interface CreateChannelDto {
  name: string;
  description: string;
  member_ids: string[];
}

/** Body of POST /team-chat/direct: the direct chat with this member, made when there is none. */
export interface OpenDirectDto {
  user_id: string;
}

export type NotificationKind =
  'mention' | 'lead_assigned' | 'sms_reply' | 'deal_created' | 'appointment_confirmed';

export type NotificationFilter = 'all' | 'mentions' | 'leads';

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  at: string;
  is_read: boolean;
  /** The page it opens. */
  href: string;
}

/** Response of GET /notifications. */
export interface NotificationList {
  items: AppNotification[];
  unread: number;
}

export interface NotificationKindConfig {
  icon: LucideIcon;
  tone: string;
}

export type NotificationFilterOption = SelectOption<NotificationFilter>;

export interface ChatListProps {
  channels: ChatChannel[] | undefined;
  activeId: string;
  onPick: (id: string) => void;
}

export interface ChatThreadProps {
  channel: ChatChannel | undefined;
}

export interface LeadLinkCardProps {
  lead: LinkedLead;
}

export interface MentionPickerProps {
  onPick: (name: string) => void;
}

export interface LeadPickerProps {
  onPick: (lead: LinkedLead) => void;
}

export interface NewChannelDialogProps {
  onCreated: (channelId: string) => void;
  onClose: () => void;
}

export interface PickPeopleDialogProps {
  title: string;
  submitLabel: string;
  people: ChatPerson[];
  /** Several people at once, or one. */
  isMulti: boolean;
  isLoading: boolean;
  error: { message?: string } | undefined;
  onSubmit: (userIds: string[]) => void;
  onClose: () => void;
}

export interface RepliesProps {
  messageId: string;
}

/** What the composer hands over: the request, and the lead card to show while it is sent. */
export interface OutgoingChat {
  args: SendChatArgs;
  lead: LinkedLead | null;
}

export interface ChatComposerProps {
  channelId: string;
  /** Shows the message at once; the thread sends it. */
  onSend: (message: OutgoingChat, attachments: MessageAttachment[]) => void;
}

/** The box above the composer. */
export type ChatPopover = 'emoji' | 'mention' | 'lead';

export interface TeamChatPageProps {
  /** The chat to open, for example a direct chat from My team. */
  channelId: string | undefined;
}

export interface MessageItemProps {
  message: ChatMessage;
  /** A reply has a smaller avatar and no replies of its own. */
  isReply?: boolean;
  /** Only for your message the list does not have yet: sends it again when it failed. */
  onRetry?: (id: string) => void;
}

export interface NotificationListProps {
  /** Closes the bell dropdown after a click. */
  onNavigate?: () => void;
}
