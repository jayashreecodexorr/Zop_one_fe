import type { JourneyStage, LeadEvent, LeadStatus, NextActionDto } from '@/modules/leads';
import type { UserSummary } from '@/shared/types/user.types';
import type { MockLead } from './mocks.types';

/** One line of a lead's log, before it gets its id, author and time. */
export type LeadLogDraft =
  | { type: 'event'; event: LeadEvent; detail: string | null }
  | { type: 'journey'; stage: JourneyStage }
  | { type: 'status'; from: LeadStatus; status: LeadStatus }
  | { type: 'assigned'; assignees: UserSummary[] }
  | { type: 'note_pinned' };

/** The changes a request makes to one lead; each is added to the log. */
export interface LeadChanges {
  event: (event: LeadEvent, detail?: string | null) => void;
  /** The journey only moves forward. */
  advance: (stage: JourneyStage) => void;
  /** A stage ticked by hand, or not ticked any more. */
  ticked: (stage: JourneyStage, isDone: boolean) => void;
  status: (status: LeadStatus) => void;
  /** forAppointment: the call to confirm a booked appointment. */
  next: (next: NextActionDto | null, forAppointment?: boolean) => void;
  assigned: (assignees: UserSummary[]) => void;
  notePinned: () => void;
}

/** Makes the change, or answers why it cannot be made. */
export type LeadChange = (lead: MockLead, changes: LeadChanges) => string | undefined;
