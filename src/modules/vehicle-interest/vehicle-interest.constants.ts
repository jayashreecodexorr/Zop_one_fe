import type { LabelledTone, SelectOption } from '@/shared/types/common.types';
import type {
  InterestLevel,
  InterestStatus,
  PaymentFrequency,
  TestDriveStatus,
  WorksheetStatus,
} from './vehicle-interest.types';

export const INTEREST_STATUSES: Readonly<Record<InterestStatus, LabelledTone>> = {
  interested: { label: 'Interested', tone: 'neutral' },
  shortlisted: { label: 'Shortlisted', tone: 'info' },
  test_drive_booked: { label: 'Test drive booked', tone: 'info' },
  test_driven: { label: 'Test driven', tone: 'primary' },
  quoted: { label: 'Quoted', tone: 'primary' },
  not_interested: { label: 'Not interested', tone: 'danger' },
  vehicle_unavailable: { label: 'Vehicle unavailable', tone: 'warning' },
  purchased: { label: 'Purchased', tone: 'success' },
};

const STATUS_CODES: readonly InterestStatus[] = [
  'interested',
  'shortlisted',
  'test_drive_booked',
  'test_driven',
  'quoted',
  'not_interested',
  'vehicle_unavailable',
  'purchased',
];

export const STATUS_OPTIONS: readonly SelectOption<InterestStatus>[] = STATUS_CODES.map(
  (value) => ({ value, label: INTEREST_STATUSES[value].label }),
);

export const LEVEL_OPTIONS: readonly SelectOption<InterestLevel>[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

export const TEST_DRIVE_STATUSES: Readonly<Record<TestDriveStatus, LabelledTone>> = {
  booked: { label: 'Booked', tone: 'info' },
  in_progress: { label: 'In progress', tone: 'warning' },
  completed: { label: 'Completed', tone: 'success' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
  no_show: { label: 'No show', tone: 'danger' },
};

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

/** An earlier version that a newer one replaced. */
export const REVISED: LabelledTone = { label: 'Revised', tone: 'success' };

export const FREQUENCY_SHORT: Readonly<Record<PaymentFrequency, string>> = {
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
  SCHEDULED: 'Test drive booked',
  WHEN: 'Date and time',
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
} as const;
