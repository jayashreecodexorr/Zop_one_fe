import type { AppraisalStatus } from '@/modules/appraisals';
import type { Vehicle } from '@/modules/inventory';

/** Codes of vehicle_interest (dictionary pages 21-22); the lead status stays the lead's own. */
export type InterestStatus =
  | 'interested'
  | 'shortlisted'
  | 'test_drive_booked'
  | 'test_driven'
  | 'quoted'
  | 'not_interested'
  | 'vehicle_unavailable'
  | 'purchased';
export type InterestLevel = 'low' | 'medium' | 'high';
export type TestDriveStatus = 'booked' | 'in_progress' | 'completed' | 'cancelled' | 'no_show';
export type WorksheetStatus =
  | 'draft'
  | 'pending_approval'
  | 'approved'
  | 'presented'
  | 'negotiating'
  | 'accepted'
  | 'declined'
  | 'expired'
  | 'superseded'
  | 'converted';
/** How often a payment of a loan is made. */
export type InstallmentFrequency = 'monthly' | 'semi_monthly' | 'bi_weekly' | 'weekly';

/** One visit; a drive without an appointment is allowed. */
export interface TestDrive {
  id: string;
  appointment_id: string | null;
  status: TestDriveStatus;
  /** Required when booked. */
  scheduled_at: string | null;
  started_at: string | null;
  /** Required when completed, at or after started_at. */
  completed_at: string | null;
  /** An active dealership user; the current user by default. */
  employee_id: string;
  employee_name: string;
  /** What the customer said after the drive. */
  feedback: string | null;
}

/** One row of a worksheet, shown as sent; `total` is given, never summed from the rows. */
interface WorksheetLine {
  label: string;
  /** Null until a price is entered. */
  amount: number | null;
  /** False for a product the customer did not take; those are not listed. */
  is_selected?: boolean;
}

/** One version of the deal worksheet; a change saves a new version. */
export interface Worksheet {
  id: string;
  /** The same for every version of one worksheet. */
  worksheet_number: string;
  /** 1, 2, 3… shown as V1, V2, V3. */
  version_number: number;
  status: WorksheetStatus;
  lines: WorksheetLine[];
  /** Amount financed after the lines. */
  total: number | null;
  /** The payment of the chosen option; all four are null until one is chosen, or when paid in cash. */
  payment_amount: number | null;
  payment_frequency: InstallmentFrequency | null;
  apr_percent: number | null;
  term_months: number | null;
  created_by: string;
  created_at: string;
}

/** The appraisal whose equity goes into the worksheet. */
export interface LinkedTrade {
  appraisal_id: string;
  reference: string;
  name: string;
  status_code: AppraisalStatus | null;
}

/** GET /leads/:id/vehicle-interests: every vehicle the customer wants, the primary first. */
export interface InterestVehicle {
  id: string;
  lead_id: string;
  is_primary: boolean;
  /** 2024 Honda Civic EX. */
  name: string;
  /** Null when the vehicle is not in stock. */
  /** One link per lead and vehicle, reused when the vehicle is added again. */
  inventory_vehicle_id: string | null;
  inventory: Vehicle | null;
  /** The vehicle's VIN from the inventory; null when not in stock. */
  vin: string | null;
  status: InterestStatus;
  /** Null until assessed. */
  interest_level: InterestLevel | null;
  added_at: string;
  /** A user or an integration. */
  added_by: string;
  /** The inquiry the vehicle came from; null when added by hand. */
  inquiry_id: string | null;
  /** Preferences or objections. */
  feedback: string | null;
  /** Required when the status is not_interested. */
  end_reason: string | null;
  /** Inventory photos first, then the photos attached to this interest. */
  photos: string[];
  notes_count: number;
  documents_count: number;
  activity_count: number;
  /** Newest first. */
  test_drives: TestDrive[];
  /** Newest first; the first is the current worksheet. */
  worksheets: Worksheet[];
  trade_in: LinkedTrade | null;
}

/** Body of PATCH /vehicle-interests/:id; making one primary unsets the others. */
export interface UpdateInterestDto {
  status?: InterestStatus;
  interest_level?: InterestLevel | null;
  is_primary?: true;
  feedback?: string | null;
  end_reason?: string | null;
  /** The inquiry it came from; null when added by hand. */
  inquiry_id?: string | null;
}

/** Body of POST /vehicle-interests/:id/test-drives: a booked drive. */
export interface TestDriveDto {
  /** ISO date-time with its time zone. */
  scheduled_at: string;
  /** An appointment of this lead; null is a visit without one. */
  appointment_id?: string | null;
  /** Who goes along; the current user when it is not sent. */
  employee_id?: string;
}

export interface UpdateInterestArgs {
  id: string;
  body: UpdateInterestDto;
}

export interface TestDriveArgs {
  id: string;
  body: TestDriveDto;
}

/** Body of PATCH /test-drives/:id; the appointment booked with the drive follows it. */
export interface UpdateTestDriveDto {
  scheduled_at?: string;
  appointment_id?: string | null;
  employee_id?: string;
  status?: TestDriveStatus;
  /** Both are required to complete it. */
  started_at?: string;
  completed_at?: string;
  feedback?: string | null;
}

export interface UpdateTestDriveArgs {
  id: string;
  body: UpdateTestDriveDto;
}

/** The vehicle a customer looks for before a stock unit is chosen; at least one field is set. */
export interface VehiclePreferenceDto {
  model_year: number | null;
  /** Codes of the lists of the dealership; a model needs its make. */
  make_id: string | null;
  model_id: string | null;
  body_style: string | null;
}

/** GET /leads/:id/vehicle-preferences. */
export interface VehiclePreference extends VehiclePreferenceDto {
  id: string;
  /** Sent back with a change, so nobody overwrites the change of someone else. */
  row_version: number;
}

/** Adds a preferred vehicle, or changes the one of `id`. */
export interface SavePreferenceArgs {
  lead_id: string;
  id?: string;
  body: VehiclePreferenceDto & { row_version?: number };
}
