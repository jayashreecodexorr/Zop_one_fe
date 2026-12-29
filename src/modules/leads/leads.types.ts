import type {
  LeadDealInfo,
  LeadProfile,
  PaymentFrequency,
  RequestedItem,
  TradeInDto,
} from './lead-profile.types';
import type { Channel, ContactChannel } from '@/shared/types/common.types';
import type { PageArgs, PaginatedList } from '@/shared/types/pagination.types';
import type { UserSummary } from '@/shared/types/user.types';
import type { Vehicle } from '@/modules/inventory';
import type { LeadLogEntry } from './lead-log.types';
import type { LeadNote } from './lead-notes.types';
import type { LeadStatus } from './lead-status.types';

export type * from './lead-log.types';
export type * from './lead-notes.types';
export type * from './lead-status.types';

export type LeadType = 'finance' | 'lease' | 'cash' | 'undecided';
export type LeadSource =
  | 'meta_ads'
  | 'website'
  | 'google_ads'
  | 'walk_in'
  | 'phone_up'
  | 'referral'
  | 'autotrader'
  | 'cargurus'
  | 'other';
export type JourneyStage =
  'created' | 'contacted' | 'appointment' | 'visit' | 'test_drive' | 'numbers' | 'sold';
type DeliveryStage = 'deal' | 'docs' | 'prep' | 'delivery';
export type LeadTab = 'all' | 'mine' | 'unread' | 'appointments_today' | 'in_showroom' | 'be_back';
export type FollowUp = 'overdue' | 'no_next_action' | 'missed_appointment';
/** Only work for the salesperson; visits are handled on the appointment card, not here. */
export type NextActionType = 'call' | 'message' | 'email' | 'task';
export type LeadsView = 'list' | 'grid';
export type LeadSortKey = 'name' | 'owner' | 'journey';
/** "-name" is descending. */
type LeadSort = LeadSortKey | `-${LeadSortKey}`;

export interface LeadAppointment {
  starts_at: string;
  purpose: string;
  is_confirmed: boolean;
}

export interface LeadNextAction {
  type: NextActionType;
  title: string;
  due_at: string;
  is_overdue: boolean;
  /**
   * Made by the backend when an appointment is booked: the call to confirm it. Confirming the
   * appointment or checking the customer in marks it done; cancelling removes it.
   */
  for_appointment: boolean;
}

export interface LeadListItem {
  id: string;
  name: string;
  phone: string;
  email: string;
  contact_channels: ContactChannel[];
  /** Null when nobody works on the lead yet. */
  owner: UserSummary | null;
  source: LeadSource;
  campaign: string | null;
  status_code: LeadStatus;
  purchase_type: LeadType;
  journey_stage: JourneyStage;
  /** Names of the vehicles, the primary one first. */
  vehicles: string[];
  appointment: LeadAppointment | null;
  next_action: LeadNextAction | null;
  /** Null until the first call, message or email. */
  last_activity: { channel: Channel; at: string } | null;
  is_unread: boolean;
}

export interface LeadVehicle {
  /** Absent on demo leads. */
  vehicle_interest_id?: string;
  name: string;
  is_primary: boolean;
  /** Null when the customer wants a vehicle that is not in stock. */
  inventory: Vehicle | null;
  quotes_count: number;
}

/** A field a partner sent that the CRM has no place for, kept as text. */
interface LeadExtraDetail {
  /** The partner's own name for it, for example utm_source or trade_in.mileage. */
  key: string;
  value: string;
}

/** The backend sends only the text, author and time; without an id it is edited on the Notes tab. */
type PinnedNote = LeadNote | Pick<LeadNote, 'body' | 'author' | 'at'>;

export interface LeadDetail extends Omit<LeadListItem, 'vehicles'>, LeadDealInfo {
  conversation_id: string;
  dealership: string;
  /** The customer of this lead; one customer can have many leads. */
  customer_id: string;
  bdc_agent: UserSummary | null;
  vehicles: LeadVehicle[];
  pinned_note: PinnedNote | null;
  /** Absent on demo leads. */
  fields?: { payment_frequency: PaymentFrequency | null };
  /** Fields of a partner lead that match nothing above; empty for leads made in the CRM. */
  extra_details: LeadExtraDetail[];
  inquiries_count: number;
  tasks_count: number;
  notes_count: number;
  delivery_stage: DeliveryStage | null;
  /** The customer has checked in and not left yet. */
  is_in_showroom: boolean;
  /** The latest changes, oldest first. */
  log: LeadLogEntry[];
}

export interface LeadStats {
  total: number;
  mine: number;
  unread: number;
  untouched: number;
  appointments_today: number;
  in_showroom: number;
  be_back: number;
  sold_month_to_date: number;
  /** People who can own a lead, for the owner filter. */
  owners: UserSummary[];
}

export interface LeadFilters {
  status_code?: LeadStatus;
  owner?: string;
  source?: LeadSource;
  purchase_type?: LeadType;
  journey?: JourneyStage;
  follow_up?: FollowUp;
  /** Leads that want this vehicle, from the Leads count of the inventory. */
  inventory_vehicle_id?: string;
}

export interface LeadListArgs extends LeadFilters, PageArgs {
  tab: LeadTab;
  sort?: LeadSort;
}

export type LeadList = PaginatedList<LeadListItem>;

interface VehicleInterestDto {
  /** A vehicle from GET /inventory (the DMS or imported); there is no vehicle outside the inventory. */
  inventory_vehicle_id: string;
  is_primary: boolean;
}

/**
 * Body of POST /leads. A saved customer with the same phone or email gets the lead; otherwise a
 * customer is created.
 */
export interface CreateLeadDto {
  /** The customer of a closed lead, for a new lead from it; null finds or creates one. */
  customer_id: string | null;
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  store_id: string;
  source: LeadSource;
  campaign: string;
  /** Null leaves the lead unassigned. */
  owner_id: string | null;
  bdc_agent_id: string | null;
  journey_stage: JourneyStage;
  purchase_type: LeadType;
  vehicles: VehicleInterestDto[];
  /** Null amounts are not known yet. */
  profile: LeadProfile;
  /** Required by the backend with a payment goal. */
  payment_frequency?: PaymentFrequency;
  trade_in: TradeInDto | null;
  note: string;
}

/** Fields of a lead that PATCH /leads/:id can change; the customer is changed on its own profile. */
type LeadFieldsDto = Omit<
  CreateLeadDto,
  'customer_id' | 'first_name' | 'last_name' | 'phone' | 'email'
>;

export interface NextActionDto {
  type: NextActionType;
  title: string;
  due_at: string;
}

/** Books a new appointment time or moves the booked one. */
export interface BookAppointmentDto {
  starts_at: string;
  purpose: string;
}

export type AppointmentChange = 'confirmed' | 'no_show' | 'cancelled';

interface CheckInDto {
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

/**
 * Body of PATCH /leads/:id, the one request that changes a lead; send only what changes (an empty
 * body is 400). A user with only showroom.manage may send appointment, appointmentStatus and
 * showroom. A sold lead never changes (409).
 */
export interface UpdateLeadDto extends Partial<LeadFieldsDto> {
  /**
   * open reopens a lost or junk lead. sold closes an open lead with its primary vehicle (the DMS makes
   * the deal); not with work fields (409), and the lead never changes after it.
   */
  status_code?: LeadStatus;
  /** Why the lead is lost or junk, up to 500 characters. */
  status_reason?: string;
  is_flagged?: boolean;
  /** Null removes the next action. */
  next_action?: NextActionDto | null;
  /** The current action was done; a done call, message or email marks the lead contacted. */
  next_action_done?: boolean;
  /** Not with appointmentStatus. */
  appointment?: BookAppointmentDto;
  appointment_status?: AppointmentChange;
  showroom?: CheckInDto | CheckOutDto;
  /** Every item set to requested goes to the customer in one email. */
  requested_items?: RequestedItem[];
}

/** A request about one lead. */
interface LeadBodyArgs<T> {
  id: string;
  body: T;
}

export type UpdateLeadArgs = LeadBodyArgs<UpdateLeadDto>;

/** Response of PATCH /leads/:id; emailSent is null when no document was requested. */
export interface LeadChangeResult extends LeadDetail {
  email_sent: boolean | null;
}

/** Response of POST /leads: true when the phone or email matched a saved customer. */
export interface CreatedLead extends LeadListItem {
  is_existing_customer: boolean;
}

export interface LeadsState {
  tab: LeadTab;
  filters: LeadFilters;
  view: LeadsView;
  sort?: LeadSort;
  page: number;
  /** Rows per page. */
  limit: number;
}

export type LeadsPreset = Pick<LeadsState, 'tab' | 'filters'>;
