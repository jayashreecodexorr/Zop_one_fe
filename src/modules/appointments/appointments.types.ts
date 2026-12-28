import type { Tone } from '@/shared/types/common.types';
import type { UserSummary } from '@/shared/types/user.types';

export type AppointmentType = 'test_drive' | 'showroom_visit' | 'finance' | 'delivery';

/** Where the customer is now, as the calendar and the showroom board show it. */
export type AppointmentState =
  'not_confirmed' | 'confirmed' | 'in_showroom' | 'on_test_drive' | 'left' | 'no_show';

/** A row of GET /appointments: a lead's appointment or the delivery of a deal. */
export interface Appointment {
  id: string;
  /** Null for a delivery of a deal made in ZOP. */
  lead_id: string | null;
  deal_id: string | null;
  customer: string;
  vehicle: string;
  type: AppointmentType;
  starts_at: string;
  duration_minutes: number;
  /** The salesperson on the calendar; null while the lead has nobody. */
  owner: UserSummary | null;
  state: AppointmentState;
}

/** Query of GET /appointments: days as YYYY-MM-DD, both included. */
export interface AppointmentArgs {
  from: string;
  to: string;
  owner?: string;
  type?: AppointmentType;
}

/** Response of GET /appointments: the rows and the salespeople of the columns. */
export interface AppointmentList {
  items: Appointment[];
  salespeople: UserSummary[];
}

type ShowroomColumn = 'expected' | 'in_showroom' | 'left';

/** Response of POST /showroom/walk-ins: the customer, now in the showroom. */
export interface ShowroomVisit {
  lead_id: string;
  customer: string;
  vehicle: string;
  owner: UserSummary | null;
  column: ShowroomColumn;
  state: AppointmentState;
  /** The appointment time; null for a walk-in. */
  starts_at: string | null;
  type: AppointmentType | null;
  is_walk_in: boolean;
}

/** Body of POST /showroom/walk-ins: a new lead that is in the showroom now. */
export interface WalkInDto {
  name: string;
  phone: string;
  vehicle: string;
  /** Empty leaves the lead unassigned. */
  owner_id: string;
}

export interface AppointmentTypeConfig {
  label: string;
}

export interface AppointmentStateConfig {
  label: string;
  tone: Tone;
}

export interface AppointmentFilters {
  owner?: string;
  type?: AppointmentType;
}

export interface AppointmentsPageProps {
  /** From `?type=`, for example the Log Test Drive link of Home. */
  initialType: AppointmentType | undefined;
}

export interface AppointmentsToolbarProps {
  /** The first day of the week shown. */
  week: string;
  onWeekChange: (week: string) => void;
  filters: AppointmentFilters;
  onFiltersChange: (filters: AppointmentFilters) => void;
  salespeople: UserSummary[];
  onBook: () => void;
  onWalkIn: () => void;
}

export interface ListViewProps {
  list: AppointmentList | undefined;
  onOpen: (appointment: Appointment) => void;
}

export interface AppointmentDetailProps {
  appointment: Appointment;
  onClose: () => void;
}

export interface WalkInDialogProps {
  salespeople: UserSummary[];
  onClose: () => void;
}
