import type { TableHeader } from '@/shared/components/ui/ui.types';
import type { SelectOption } from '@/shared/types/common.types';
import type {
  AppointmentState,
  AppointmentStateConfig,
  AppointmentType,
  AppointmentTypeConfig,
} from './appointments.types';

export const APPOINTMENTS_TEXT = {
  VIEWS: 'Calendar view',
  DAY: 'Day',
  WEEK: 'Week',
  LIST: 'List',
  THIS_WEEK: 'This week',
  PREVIOUS: 'Previous',
  NEXT: 'Next',
  SALESPERSON: 'Salesperson',
  TYPE: 'Type',
  BOOK: 'Book Appointment',
  NO_APPOINTMENTS: 'No appointments on this day.',
  NO_WEEK: 'No appointments this week.',
  UNASSIGNED: 'Unassigned',
  CONFIRM: 'Confirm',
  RESCHEDULE: 'Reschedule',
  NO_SHOW: 'No show',
  CANCEL: 'Cancel',
  CHECK_IN: 'Check in',
  CHECK_OUT: 'Check out',
  OPEN_LEAD: 'Open lead',
  OPEN_DEALS: 'Open deals',
  DONE: 'Appointment updated',
  CHECKED_IN: 'Checked in',
  SHOWROOM: 'Showroom Board',
  ADD_WALK_IN: 'Add walk-in',
  ASSIGN: 'Assign',
  WALK_IN: 'Walk-in',
  WALK_IN_TITLE: 'Add walk-in',
  NAME: 'Customer name',
  PHONE: 'Phone',
  VEHICLE: 'Vehicle interest',
  ASSIGN_TO: 'Assign to',
  LEAVE_UNASSIGNED: 'Leave unassigned',
  WALK_IN_ADDED: 'Walk-in added to the showroom',
  REQUIRED: 'Enter the name and phone',
  WHEN: 'When',
  CUSTOMER: 'Customer',
  STATUS: 'Status',
  MINUTES: 'min',
} as const;

export const APPOINTMENT_TYPES: Readonly<Record<AppointmentType, AppointmentTypeConfig>> = {
  test_drive: { label: 'Test Drive' },
  showroom_visit: { label: 'Showroom Visit' },
  finance: { label: 'Finance Meeting' },
  delivery: { label: 'Delivery' },
};

export const TYPE_OPTIONS: readonly SelectOption<AppointmentType>[] = (
  ['test_drive', 'showroom_visit', 'finance', 'delivery'] as const
).map((value) => ({ value, label: APPOINTMENT_TYPES[value].label }));

export const APPOINTMENT_STATES: Readonly<Record<AppointmentState, AppointmentStateConfig>> = {
  not_confirmed: { label: 'Not confirmed', tone: 'warning' },
  confirmed: { label: 'Confirmed', tone: 'success' },
  in_showroom: { label: 'In showroom', tone: 'primary' },
  on_test_drive: { label: 'On test drive', tone: 'info' },
  left: { label: 'Left', tone: 'neutral' },
  no_show: { label: 'No show', tone: 'danger' },
};

export const DAYS_IN_WEEK = 7;

export const LIST_HEADERS: readonly TableHeader<never>[] = [
  { label: APPOINTMENTS_TEXT.WHEN },
  { label: APPOINTMENTS_TEXT.CUSTOMER },
  { label: APPOINTMENTS_TEXT.TYPE },
  { label: APPOINTMENTS_TEXT.VEHICLE },
  { label: APPOINTMENTS_TEXT.SALESPERSON },
  { label: APPOINTMENTS_TEXT.STATUS },
];
