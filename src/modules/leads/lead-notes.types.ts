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
  /** People of the team the note is for. */
  mentioned_user_ids?: string[];
  at: string;
}

/** Body of POST /leads/:id/notes; text up to 1000 characters. Pinning unpins the other note. */
export interface CreateNoteDto {
  body: string;
  is_pinned: boolean;
  /** Only people who may see the note. */
  mentioned_user_ids?: string[];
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
  source_id: LeadSource;
  campaign_id: string | null;
  /** Null when it was added by hand and not from a message. */
  channel: Channel | null;
  /** What it is about; absent on demo leads. */
  inquiry_type?: InquiryType | null;
  /** The vehicle asked about; null when none was named. */
  vehicle: string | null;
  /** What the customer wrote or said; empty when nothing was sent. */
  message: string | null;
  received_at: string;
}

/** A code of the dealership's own list, for example availability. */
export type InquiryType = string;

/** Body of POST /leads/:id/inquiries, which answers with the whole list. */
export interface CreateInquiryDto {
  source_id: LeadSource;
  campaign_id: string | null;
  inquiry_type: InquiryType | null;
  /** A vehicle of this lead. */
  vehicle_interest_id: string | null;
  received_at: string;
  message: string | null;
}

export interface AddInquiryArgs {
  lead_id: string;
  body: CreateInquiryDto;
}
