import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { DetailTab, LeadDetail } from '@/modules/leads';
import type { Tone } from '@/shared/types/common.types';
import type {
  CallEvent,
  ConversationSummary,
  MessageEvent,
  NoteEvent,
  TimelineEvent,
  SendMessageArgs,
} from '../conversations.types';
import type { MessageAttachment } from '@/shared/types/attachment.types';

export interface LeadConversationProps {
  leadId: string;
}

/** Notes and calls change the lead, so the timeline knows it. */
interface LeadIdProps {
  leadId: string;
}

export interface ConversationPanelProps extends LeadIdProps {
  conversationId: string;
  customerName: string;
}

export interface ComposerProps {
  conversationId: string;
  customerName: string;
  /** Shows the message at once; the panel sends it. */
  onSend: (args: SendMessageArgs, attachments: MessageAttachment[]) => void;
}

/** Sends a message that failed again. */
interface RetryProps {
  onRetry: (id: string) => void;
}

export interface TimelineProps extends LeadIdProps, RetryProps {
  events: TimelineEvent[];
}

export interface TimelineEventProps extends LeadIdProps, RetryProps {
  event: TimelineEvent;
}

export interface MessageBubbleProps extends RetryProps {
  event: MessageEvent;
}

export interface CallLogProps extends LeadIdProps {
  event: CallEvent;
}

export interface NoteBubbleProps extends LeadIdProps {
  event: NoteEvent;
}

export interface EventCardProps {
  icon: LucideIcon;
  tone: Tone;
  title: string;
  description: string;
  at: string;
  /** Before the time. */
  action?: ReactNode;
  /** After the time. */
  menu?: ReactNode;
}

export interface InboxListProps {
  activeId: string | undefined;
  onSelect: (conversation: ConversationSummary) => void;
}

export interface InboxRowProps {
  conversation: ConversationSummary;
  isActive: boolean;
  onSelect: (conversation: ConversationSummary) => void;
}

export interface InboxChatProps {
  conversation: ConversationSummary;
  onBack: () => void;
}

interface InboxLeadProps {
  lead: LeadDetail;
}

export interface InboxLeadHeaderProps extends InboxLeadProps {
  /** The open side panel shows the journey on wide screens. */
  isPanelOpen: boolean;
  onBack: () => void;
}

export interface InboxJourneyProps extends InboxLeadProps {
  className?: string;
}

export interface InboxSidePanelProps extends InboxLeadProps {
  isOpen: boolean;
  onToggle: () => void;
  onOpenTab: (tab: DetailTab) => void;
}

export interface TemplatePickerProps {
  firstName: string;
  agentName: string;
  onSelect: (text: string) => void;
}
