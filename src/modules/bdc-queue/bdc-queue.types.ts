import type { LeadSource } from '@/modules/leads';
import type { SelectOption, Tone } from '@/shared/types/common.types';
import type { UserSummary } from '@/shared/types/user.types';

/** Why a lead is in the queue. */
export type QueueReason = 'new' | 'retry' | 'overdue' | 'stale' | 'today';

export type QueueFilter = 'all' | 'new' | 'retry' | 'overdue';

export type CallOutcome =
  'reached' | 'no_answer' | 'voicemail' | 'booked' | 'wrong_number' | 'not_interested';

interface QueueVehicle {
  name: string;
  stock_number: string | null;
  price: number | null;
}

/** A lead waiting for a call from the queue. */
export interface QueueItem {
  lead_id: string;
  customer: string;
  phone: string;
  email: string;
  source_id: LeadSource;
  location: string;
  vehicle: QueueVehicle | null;
  /** What the customer wrote, for example in the website form. */
  inquiry: string;
  /** The salesperson of the lead. */
  owner: UserSummary | null;
  /** Whose queue it is in. */
  worker: UserSummary;
  reason: QueueReason;
  /** Since when the lead waits. */
  since: string;
  attempt: number;
  max_attempts: number;
  /** When to call again after no answer. */
  retry_at: string | null;
}

/** Response of GET /bdc-queue: the user's queue, or the whole location for a read-only monitor. */
export interface QueueList {
  items: QueueItem[];
  counts: Record<QueueFilter, number>;
}

/** Body of POST /bdc-queue/:leadId/outcome. No answer keeps the lead for a retry. */
export interface OutcomeDto {
  outcome: CallOutcome;
}

export interface OutcomeArgs extends OutcomeDto {
  lead_id: string;
}

/** Body of POST /bdc-queue/:leadId/reassign. */
export interface ReassignDto {
  worker_id: string;
}

export interface ReassignArgs extends ReassignDto {
  lead_id: string;
}

export interface QueueReasonConfig {
  label: string;
  tone: Tone;
}

export type OutcomeOption = SelectOption<CallOutcome>;

export interface QueueListProps {
  list: QueueList | undefined;
  /** Kept while another filter loads. */
  counts: QueueList['counts'] | undefined;
  filter: QueueFilter;
  onFilterChange: (filter: QueueFilter) => void;
  activeId: string | undefined;
  onPick: (leadId: string) => void;
}

export interface FocusCardProps {
  item: QueueItem;
  position: number;
  total: number;
  onPrevious: () => void;
  onNext: () => void;
}

export interface QueueMonitorProps {
  list: QueueList | undefined;
}

export interface ReassignDialogProps {
  item: QueueItem;
  onClose: () => void;
}
