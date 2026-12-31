import type { LabelledTone } from '@/shared/types/common.types';
import type {
  InstallmentFrequency,
  InterestStatus,
  TestDriveStatus,
  WorksheetStatus,
} from './vehicle-interest.types';
import type { DriveAction, PreferenceAction } from './components/vehicle-interest-props.types';

export const TEST_DRIVE_STATUSES: Readonly<Record<TestDriveStatus, LabelledTone>> = {
  booked: { label: 'Booked', tone: 'info' },
  in_progress: { label: 'In progress', tone: 'warning' },
  completed: { label: 'Completed', tone: 'success' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
  no_show: { label: 'No show', tone: 'danger' },
};

/** Vehicles of the lead that nobody will drive. */
export const NOT_FOR_DRIVE: readonly InterestStatus[] = [
  'not_interested',
  'vehicle_unavailable',
  'purchased',
];

export const DRIVE_ACTIONS: readonly DriveAction[] = [
  'Complete',
  'Reschedule',
  'Cancel test drive',
];

export const WORKSHEET_STATUSES: Readonly<Record<WorksheetStatus, LabelledTone>> = {
  draft: { label: 'Draft', tone: 'neutral' },
  pending_approval: { label: 'Pending approval', tone: 'warning' },
  approved: { label: 'Approved', tone: 'info' },
  presented: { label: 'Presented', tone: 'success' },
  negotiating: { label: 'Negotiating', tone: 'warning' },
  accepted: { label: 'Accepted', tone: 'success' },
  declined: { label: 'Declined', tone: 'danger' },
  expired: { label: 'Expired', tone: 'neutral' },
  superseded: { label: 'Revised', tone: 'neutral' },
  converted: { label: 'Converted', tone: 'success' },
};

/** What the customer said about an earlier version stays visible. */
export const ANSWERED: readonly WorksheetStatus[] = ['accepted', 'declined', 'expired'];

/** An earlier version that a newer one replaced. */
export const REVISED: LabelledTone = { label: 'Revised', tone: 'success' };

export const FREQUENCY_SHORT: Readonly<Record<InstallmentFrequency, string>> = {
  monthly: 'month',
  semi_monthly: 'half month',
  bi_weekly: '2 weeks',
  weekly: 'week',
};

export const VEHICLE_INTEREST_TEXT = {
  TITLE: 'Vehicles of interest',
  PICKER: 'Vehicles of the lead',
  PRIMARY: 'Primary vehicle',
  PRIMARY_BADGE: 'Primary',
  ADD_VEHICLE: 'Add vehicle',
  EMPTY: 'No vehicle yet',
  EMPTY_HINT: 'Add the vehicles the customer is interested in.',
  ALL_PHOTOS: 'Show all photos',
  PREVIOUS_PHOTO: 'Previous photo',
  NEXT_PHOTO: 'Next photo',
  PHOTO_OF: 'Photo of the vehicle',
  STOCK: 'Stock #',
  VIN: 'VIN',
  ODOMETER: 'Odometer',
  COLOUR: 'Exterior',
  PRICE: 'Price',
  INTERIOR: 'Interior',
  TRANSMISSION: 'Transmission',
  DRIVETRAIN: 'Drivetrain',
  BODY: 'Body style',
  SEATS: 'Seats',
  FUEL: 'Fuel type',
  COPY_VIN: 'Copy VIN',
  VIN_COPIED: 'VIN copied',
  NOT_IN_STOCK: 'Not in stock',
  VIEW_INVENTORY: 'View inventory',
  ACTIONS: 'Vehicle actions',
  SET_PRIMARY: 'Set as primary',
  COPY_STOCK: 'Copy stock number',
  STOCK_COPIED: 'Stock number copied',
  PRIMARY_SAVED: 'Primary vehicle changed',
  INTEREST_TITLE: 'Vehicle interest',
  STATUS: 'Status',
  LEVEL: 'Interest level',
  ADDED_ON: 'Date added',
  ADDED_BY: 'Added by',
  EDIT: 'Edit',
  EDIT_TITLE: 'Edit vehicle interest',
  SAVE: 'Save',
  SAVED: 'Vehicle interest saved',
  TEST_DRIVE: 'Test drive',
  SCHEDULE: 'Schedule',
  SCHEDULE_TITLE: 'Schedule test drive',
  SCHEDULE_HINT: 'If the customer has no appointment that day, one is booked with it.',
  SCHEDULED: 'Test drive booked',
  DRIVE_MENU: 'Test drive options',
  RESCHEDULE: 'Reschedule',
  RESCHEDULE_TITLE: 'Reschedule test drive',
  RESCHEDULE_HINT: 'The appointment booked with it moves too.',
  RESCHEDULED: 'Test drive moved',
  CANCEL_DRIVE: 'Cancel test drive',
  CANCEL_HINT:
    'The appointment booked with it is cancelled too. An appointment you booked yourself stays.',
  DRIVE_CANCELLED: 'Test drive cancelled',
  VEHICLE: 'Vehicle',
  ASK_TITLE: 'Book the vehicle too?',
  ASK_HINT: 'The appointment is booked. You can also book the vehicle for the test drive now.',
  ASK_NO_VEHICLE:
    'The appointment is booked. To book a test drive, first add a vehicle to the lead.',
  ASK_YES: 'Yes, book the vehicle',
  ASK_NO: 'No, only the appointment',
  APPOINTMENT: 'Appointment',
  NO_APPOINTMENT: 'Without an appointment',
  LINKED: 'With appointment',
  WHEN: 'Date and time',
  EMPLOYEE: 'Employee',
  EMPLOYEE_ME: 'Me',
  COMPLETE_TITLE: 'Complete test drive',
  COMPLETE: 'Complete',
  COMPLETED: 'Test drive completed',
  STARTED_AT: 'Started',
  ENDED_AT: 'Ended',
  END_FIRST: 'The end cannot be before the start.',
  FEEDBACK_HINT: 'What did the customer say after the drive?',
  INQUIRY: 'Came from inquiry',
  NO_INQUIRY: 'Added by hand',
  NO_TEST_DRIVE: 'No test drive yet.',
  FEEDBACK: 'Customer feedback',
  END_REASON: 'Why not interested',
  NOT_ASSESSED: 'Not assessed',
  PHOTOS: 'Photos',
  NOTES: 'Vehicle notes',
  DOCUMENTS: 'Documents',
  ACTIVITY: 'Activity',
  WORKSHEET_TITLE: 'Worksheet & quotes',
  WORKSHEET: 'Worksheet',
  NEW_QUOTE: 'New quote',
  NO_WORKSHEET: 'No worksheet yet.',
  NO_PAYMENT: 'No payment option chosen yet.',
  CREATE_WORKSHEET: 'Create worksheet',
  AMOUNT_FINANCED: 'Amount financed',
  ESTIMATED: 'Estimated payment',
  PER: '/',
  MONTHS: 'months',
  OPEN_WORKSHEET: 'Open worksheet',
  PRINT: 'Print',
  SHARE: 'Share',
  WORKSHEET_ACTIONS: 'Worksheet actions',
  COPY_NUMBER: 'Copy number',
  NUMBER_COPIED: 'Worksheet number copied',
  LINK_COPIED: 'Link copied',
  HISTORY: 'Quote history',
  BY: 'by',
  TRADE_TITLE: 'Linked trade-in',
  PREFERRED: 'Preferred vehicle',
  PREFERRED_NONE: 'What the customer looks for, when no stock unit is chosen yet.',
  PREFERRED_ADD: 'Add',
  PREFERRED_ADD_TITLE: 'Add preferred vehicle',
  PREFERRED_EDIT_TITLE: 'Edit preferred vehicle',
  PREFERRED_MENU: 'Preferred vehicle options',
  PREFERRED_SAVED: 'Preferred vehicle saved',
  PREFERRED_REMOVED: 'Preferred vehicle removed',
  YEAR: 'Year',
  YEAR_WRONG: 'Enter a year from 1900 to 2100.',
  MAKE: 'Make',
  MODEL: 'Model',
  ANY: 'Any',
} as const;

export const FEEDBACK_MAX = 1000;
export const YEAR_RANGE = { MIN: 1900, MAX: 2100 } as const;
export const PREFERENCE_ACTIONS: readonly PreferenceAction[] = ['Edit', 'Remove'];
