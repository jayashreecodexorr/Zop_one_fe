import type { ReactNode } from 'react';
import type { SelectOption } from '@/shared/types/common.types';
import type {
  BookAppointmentDto,
  CheckOutDto,
  JourneyStage,
  LeadDetail,
  LeadNote,
  LeadStatus,
  NextActionType,
  OpenLeadStatus,
} from '../../leads.types';

/** The tabs of a lead; the inbox shows journey in place of inquiries and activity. */
export type DetailTab =
  | 'conversation'
  | 'journey'
  | 'inquiries'
  | 'vehicles'
  | 'credit'
  | 'appraisals'
  | 'tasks'
  | 'notes'
  | 'activity';

export type OpenLeadTab = (tab: DetailTab) => void;

export type LeadAction = 'Edit Lead' | 'Reassign' | 'Mark as Lost' | 'Mark as Junk';

/** Buttons of the header, next to the menu. */
export type HeaderAction = LeadAction | 'Mark as Sold';

/** Every action of the header except the one that opens a page. */
export type LeadDialog = Exclude<HeaderAction, 'Edit Lead'>;

export type NextActionMenuAction = 'Edit' | 'Delete';

export type AppointmentDialogKind = 'book' | 'checkOut';

/** done: the current action was done; edit: change it; new: there was none. */
export type NextActionMode = 'done' | 'edit' | 'new';

/** The dialogs the Next step card of the journey opens. */
export type JourneyDialog = NextActionMode | 'book' | 'checkOut' | 'sold';

export type AppointmentAction = 'Confirm' | 'Reschedule' | 'No show' | 'Cancel';

/** Statuses that close a lead and need a reason. */
export type ClosedStatus = Extract<LeadStatus, 'lost' | 'junk'>;

export interface LeadDetailPageProps {
  id: string;
  /** Passed in by the route, so this module does not depend on the conversations module. */
  conversation: ReactNode;
  /** The lead's tasks, passed in by the route for the same reason. */
  tasks: ReactNode;
  /** The vehicles of the lead with their worksheets; full width. */
  vehicles: ReactNode;
  /** The credit application; it fills the page in place of the three columns. */
  credit: ReactNode;
  /** The appraisals of the customer's vehicles; full width like the credit application. */
  appraisals: ReactNode;
}

export interface LeadSectionProps {
  lead: LeadDetail;
}

export interface TabContentProps
  extends LeadSectionProps, Pick<LeadDetailPageProps, 'conversation' | 'tasks'> {
  tab: DetailTab;
}

export interface LeadTabsProps extends LeadSectionProps {
  items: readonly SelectOption<DetailTab>[];
  value: DetailTab;
  onChange: (tab: DetailTab) => void;
}

interface OpenTabProps {
  onOpenTab: (tab: DetailTab) => void;
}

export interface LeadSidePanelProps extends LeadSectionProps, OpenTabProps {}

export interface VehicleInterestCardProps extends OpenTabProps, Pick<LeadDetail, 'vehicles'> {
  leadId: string;
}

export interface LogCardProps extends Pick<LeadDetail, 'log'> {
  /** Without it the card lists every change: the Activity tab. */
  onOpenTab?: (tab: DetailTab) => void;
}

export interface PinnedNoteCardProps {
  leadId: string;
  note: NonNullable<LeadDetail['pinned_note']>;
}

export interface NoteDialogProps {
  leadId: string;
  /** Without it a new note is added. */
  note?: LeadNote | undefined;
  onClose: () => void;
}

export interface NextActionCardProps extends LeadSectionProps {
  /** Simple has a round check on the right and no menu. */
  variant?: 'full' | 'simple';
}

export interface LeadHeaderProps extends LeadSectionProps {
  /** The journey bar shows only on the Conversation tab. */
  hasJourney: boolean;
  /** Saves at once; closing a lead goes through its own dialogs. */
  onStatusChange: (status: OpenLeadStatus) => void;
  onAction: (action: HeaderAction) => void;
}

export interface LeadDialogProps extends LeadSectionProps {
  onClose: () => void;
}

export interface CloseLeadDialogProps extends LeadDialogProps {
  status: ClosedStatus;
}

export interface CloseLeadConfig {
  title: string;
  text: string;
  reasons: readonly string[];
  /** Message after saving. */
  done: string;
}

export interface NextActionDialogProps extends LeadDialogProps {
  mode: NextActionMode;
}

export interface NextActionValues {
  type: NextActionType;
  title: string;
  due_at: string;
}

export type CheckOutValues = Omit<CheckOutDto, 'action'>;

/** A lead to give a salesperson: only what the dialog shows. */
interface AssignTarget {
  id: string;
  name: string;
}

export interface AssignLeadDialogProps {
  lead: AssignTarget;
  onClose: () => void;
}

export interface NextStepFieldsProps {
  values: NextActionValues;
  /** False when the type was already picked, as in the done dialog. */
  hasType?: boolean;
  /** Shows the errors after the first submit. */
  isChecked: boolean;
  onChange: (patch: Partial<NextActionValues>) => void;
}

/** What comes after a done action: one of the action types, an appointment, or nothing. */
export type NextChoice = NextActionType | 'appointment' | 'nothing';

export interface AppointmentFieldsProps {
  values: BookAppointmentDto;
  isChecked: boolean;
  onChange: (patch: Partial<BookAppointmentDto>) => void;
}

export interface JourneyRow {
  value: JourneyStage;
  label: string;
  state: 'done' | 'current' | 'next';
  /** When and by whom it was reached; null for a step not reached or reached before the log. */
  at: string | null;
  author: string | null;
  /** The work that moved it, for example "Appointment booked: Test Drive". */
  how: string | null;
}
