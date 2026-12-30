import type { UserSummary } from '@/shared/types/user.types';

export type AppointmentType =
  'showroom_visit' | 'test_drive' | 'appraisal' | 'finance' | 'delivery' | 'other';

export interface LeadAppointment {
  starts_at: string;
  purpose: string;
  is_confirmed: boolean;
}

/** The latest appointment that is over. */
export interface LastAppointment {
  starts_at: string;
  purpose: string;
  status: 'completed' | 'no_show' | 'cancelled';
}

/** The booked appointment, as the form that moves it needs it. */
export interface NextAppointment {
  id: string;
  appointment_type: AppointmentType;
  starts_at: string;
  ends_at: string | null;
  host: UserSummary | null;
}

/** Books a new appointment time or moves the booked one. */
export interface BookAppointmentDto {
  starts_at: string;
  appointment_type: AppointmentType;
  /** Free text; the name of the type when it is not sent. */
  purpose?: string;
  /** Who meets the customer; the backend chooses when it is not sent. */
  host_id?: string;
  ends_at?: string | null;
}

export type AppointmentChange = 'confirmed' | 'no_show' | 'cancelled';

export interface CheckInDto {
  action: 'check_in';
}

/** The customer left without buying (be back). */
export interface CheckOutDto {
  action: 'check_out';
  had_test_drive: boolean;
  got_numbers: boolean;
  /** When to call the customer back. */
  call_back_at: string;
}
