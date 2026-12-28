import type { Channel } from '@/shared/types/common.types';
import type { LeadSource } from './leads.types';

/**
 * A note on a lead, from GET /leads/:id/notes (pinned first, then newest first). The same note shows
 * in the conversation with its id; the pinned one also shows on the lead page.
 */
export interface LeadNote {
  id: string;
  body: string;
  author: string;
  /** True for the signed-in user's own notes; only those can be edited. */
  is_mine: boolean;
  is_pinned: boolean;
  at: string;
}

/** Body of POST /leads/:id/notes; text up to 1000 characters. Pinning unpins the other note. */
export interface CreateNoteDto {
  body: string;
  is_pinned: boolean;
}

/** Body of PATCH /leads/:id/notes/:noteId; text only on the user's own note (else 403). */
export type UpdateNoteDto = Partial<CreateNoteDto>;

export interface AddNoteArgs {
  lead_id: string;
  body: CreateNoteDto;
}

export interface UpdateNoteArgs {
  lead_id: string;
  id: string;
  body: UpdateNoteDto;
}

/**
 * Every time the customer asked again: a form, a call, a partner lead. From GET
 * /leads/:id/inquiries, newest first.
 */
export interface LeadInquiry {
  id: string;
  source: LeadSource;
  channel: Channel;
  /** The vehicle asked about; null when none was named. */
  vehicle: string | null;
  /** What the customer wrote or said; empty when nothing was sent. */
  message: string;
  received_at: string;
}
