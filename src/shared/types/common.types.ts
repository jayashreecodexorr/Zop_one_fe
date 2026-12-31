import type { ReactNode } from 'react';
import type { MessageAttachment } from './attachment.types';

export type Tone = 'success' | 'info' | 'primary' | 'neutral' | 'danger' | 'warning';

export type MessageChannel = 'sms' | 'email' | 'whatsapp' | 'instagram' | 'facebook';

export type Channel = MessageChannel | 'call';

/** Channels that open with a link to a phone number or email address. */
export type ContactChannel = 'call' | 'sms' | 'whatsapp' | 'email';

/** Admin Panel for super admins, CRM for the users of a tenant. */
export type PanelKey = 'crm' | 'admin';

export interface SelectOption<T extends string> {
  value: T;
  label: string;
  /** Class of the coloured dot before the label, for a status. */
  dot?: string | undefined;
}

export interface LabelledTone {
  label: string;
  tone: Tone;
}

export interface ChildrenProps {
  children: ReactNode;
}

/**
 * Where a sent message is. sent, delivered and read come from the server; sending (on its way,
 * shown at once) and failed (not sent, with Retry) only live in the browser.
 */
export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'failed';

/** A message the user sent that the list from the server does not show yet. */
export interface PendingMessage<A> {
  id: string;
  args: A;
  at: string;
  status: Extract<MessageStatus, 'sending' | 'sent' | 'failed'>;
  /** The chosen files, shown until the server has them. */
  attachments: MessageAttachment[];
  /** The id the server gave it, once sent. */
  sentId: string | null;
}

/** An uploaded file of a record, for example a document of a credit application or an appraisal. */
export interface StoredFile {
  id: string;
  /** The file this one replaced. */
  previous_file_id?: string | null;
  name: string;
  /** Bytes. */
  size: number;
  uploaded_by: string;
  uploaded_at: string;
  /** Download link; null while the file is not stored yet. */
  url: string | null;
}

/** A note of a record, for example finance or appraisal notes. */
export interface NoteItem {
  id: string;
  body: string;
  author: string;
  at: string;
}

/** A moment as a clock in some time zone shows it. */
export interface ZonedTime {
  /** YYYY-MM-DD. */
  day: string;
  /** Minutes since midnight. */
  minutes: number;
}

/** The editors of /settings?modal=. */
export type SettingsModal = 'columns' | 'pipelines';
