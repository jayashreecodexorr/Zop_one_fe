import type { UserSummary } from '@/shared/types/user.types';
import type { JourneyStage, LeadStatus } from './leads.types';

/** The activity log of a lead: every change, with who did it and when. */
interface LogEntryBase {
  id: string;
  /** Who did it. */
  author: string;
  at: string;
}

interface StatusLogEntry extends LogEntryBase {
  type: 'status';
  /** Null when the lead was new. */
  from: LeadStatus | null;
  status: LeadStatus;
}

interface AssignedLogEntry extends LogEntryBase {
  type: 'assigned';
  assignees: UserSummary[];
}

interface NotePinnedLogEntry extends LogEntryBase {
  type: 'note_pinned';
}

interface JourneyLogEntry extends LogEntryBase {
  type: 'journey';
  stage: JourneyStage;
}

/** Things done on the lead that are not a change of status or stage. */
export type LeadEvent =
  | 'action_done'
  | 'appointment_booked'
  | 'appointment_confirmed'
  | 'appointment_cancelled'
  | 'no_show'
  | 'checked_in'
  | 'checked_out'
  | 'next_action_saved'
  | 'next_action_removed'
  | 'appointment_moved'
  /** detail: "Changed source, campaign, trade-in". */
  | 'edited'
  | 'profile_updated'
  | 'flagged'
  | 'unflagged'
  /** detail: the labels of the items. */
  | 'items_requested'
  /** detail: "Insurance: received". */
  | 'item_status'
  | 'import_updated'
  /** detail: the start of the note. */
  | 'note_added'
  | 'note_edited'
  | 'note_unpinned'
  /** detail: the title of the task. */
  | 'task_added'
  | 'task_done'
  /** detail: "SMS: the start of the text". */
  | 'message_sent'
  | 'conversation_closed'
  | 'conversation_reopened'
  /** detail: "Outgoing · Connected · 2m 34s" or the BDC outcome. */
  | 'call_logged'
  /** detail: the vehicle. */
  | 'quote_saved'
  | 'quote_sent'
  /** detail: the BDC agent who calls next. */
  | 'bdc_reassigned';

interface EventLogEntry extends LogEntryBase {
  type: 'event';
  event: LeadEvent;
  /** For example the title of the action or the purpose of the appointment. */
  detail: string | null;
}

/** From GET /leads/:id/activity: a task, inquiry, call or file of the lead. */
interface ActivityLogEntry extends LogEntryBase {
  type: 'activity';
  summary: string;
}

/** An entry of GET /leads/:id/activity (newest first). */
export interface LeadActivity {
  id: string;
  /** "lead" for a change of the lead itself, else the record, for example "task". */
  record_type: string;
  event_code: string;
  occurred_at: string;
  actor: string;
  summary: string;
}

export type LeadLogEntry =
  | ActivityLogEntry
  | StatusLogEntry
  | AssignedLogEntry
  | NotePinnedLogEntry
  | JourneyLogEntry
  | EventLogEntry;
