import type { CallOutcome } from '@/modules/bdc-queue';
import type { SelectOption, Tone } from '@/shared/types/common.types';
import type { UserSummary } from '@/shared/types/user.types';

type CallDirection = 'inbound' | 'outbound';

export type CallStatus = 'in_progress' | 'completed' | 'missed' | 'voicemail';

export type CallFilter = 'all' | CallDirection | 'missed';

export interface CallLog {
  id: string;
  lead_id: string | null;
  /** Null for a number that is not a customer yet. */
  customer: string | null;
  number: string;
  direction: CallDirection;
  status: CallStatus;
  duration_seconds: number;
  started_at: string;
  /** What the call achieved, for example "Appointment booked". */
  outcome: string | null;
  vehicle: string | null;
  agent: UserSummary;
}

export interface CallKpis {
  calls_today: number;
  inbound: number;
  missed: number;
  avg_talk_seconds: number;
}

/** Response of GET /calls; `active` is the user's call that is going on now. */
export interface CallList {
  kpis: CallKpis;
  items: CallLog[];
  active: CallLog | null;
}

/** Body of POST /calls: calls a number through Twilio. */
export interface StartCallDto {
  number: string;
  lead_id: string | null;
}

/** Body of POST /calls/:id/end. */
export interface EndCallDto {
  outcome: CallOutcome | null;
  notes: string;
}

export interface EndCallArgs extends EndCallDto {
  id: string;
}

export interface CallStatusConfig {
  label: string;
  tone: Tone;
}

export type CallFilterOption = SelectOption<CallFilter>;

export interface ActiveCallPanelProps {
  call: CallLog;
}

export interface CallTableProps {
  items: CallLog[] | undefined;
  onCallBack: (call: CallLog) => void;
}

export interface DialerDialogProps {
  name?: string;
  number?: string;
  leadId?: string;
  onClose: () => void;
}
