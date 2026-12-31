import type {
  ConversationState,
  LeadDealInfo,
  LeadFormFields,
  LeadMilestones,
  LeadProfile,
  LeadTabCounts,
  PaymentFrequency,
  RequestedItemDto,
  TradeInDto,
} from './lead-profile.types';
import type { Channel, ContactChannel } from '@/shared/types/common.types';
import type { UserSummary } from '@/shared/types/user.types';
import type { Vehicle } from '@/modules/inventory';
import type {
  AppointmentChange,
  BookAppointmentDto,
  CheckInDto,
  CheckOutDto,
  LastAppointment,
  LeadAppointment,
  NextAppointment,
} from './lead-appointment.types';
import type { FollowUp, LeadColumnFields } from './lead-columns.types';
import type { LeadCustomer, PreferredChannel, YesNo } from './lead-contact.types';
import type { JourneyStage, JourneyStep } from './lead-journey.types';
import type { LeadLogEntry } from './lead-log.types';
import type { LeadNote } from './lead-notes.types';
import type { LeadStatus } from './lead-status.types';

export type * from './lead-appointment.types';
export type * from './lead-columns.types';
export type * from './lead-contact.types';
export type * from './lead-filters.types';
export type * from './lead-journey.types';
export type * from './saved-filters.types';
export type * from './lead-log.types';
export type * from './lead-notes.types';
export type * from './lead-options.types';
export type * from './lead-status.types';

/** What kind of deal it is; the same list for every dealership. */
export type LeadType = 'retail' | 'wholesale' | 'only_sell' | 'other';
export interface PossibleMatchArgs {
  /** The last 10 digits; empty when not typed yet. */
  phone: string;
  email: string;
}
/** A lead that already has the phone or email of a new one. */
export interface PossibleMatch {
  id: string;
  name: string;
  matched_on: 'phone' | 'email';
}
export type PurchaseType = 'cash' | 'finance' | 'undecided';
/** A code of the dealership's own list of sources, for example walk_in. */
export type LeadSource = string;
type DeliveryStage = 'deal' | 'docs' | 'prep' | 'delivery';
/** Only work for the salesperson; visits are handled on the appointment card, not here. */
export type NextActionType = 'call' | 'message' | 'email' | 'task';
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

export interface LeadListItem extends LeadColumnFields {
  id: string;
  name: string;
  phone: string;
  email: string;
  contact_channels: ContactChannel[];
  /** The salesperson; null when nobody works on the lead yet. */
  owner: UserSummary | null;
  source_id: LeadSource;
  /** A code of the dealership's own list of campaigns. */
  campaign_id: string | null;
  status_code: LeadStatus;
  /** Null while it is not known. */
  purchase_type: PurchaseType | null;
  /** The furthest step the lead reached. */
  journey_stage: JourneyStage;
  /** Every step in order. */
  journey: JourneyStep[];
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

export interface LeadDetail extends Omit<LeadListItem, 'vehicles' | 'created_at'>, LeadDealInfo {
  conversation_id: string;
  /** Short number people can say on the phone; absent on demo leads. */
  lead_number?: string | null;
  dealership: string;
  /** The customer of this lead; one customer can have many leads. */
  customer_id: string;
  /** Absent on demo leads, like the fields below that say so. */
  customer?: LeadCustomer;
  /** The BDC agents who work on the lead. */
  bdc: UserSummary[];
  vehicles: LeadVehicle[];
  pinned_note: PinnedNote | null;
  /** Absent on demo leads. */
  fields?: LeadFormFields;
  /** Fields of a partner lead that match nothing above; empty for leads made in the CRM. */
  extra_details: LeadExtraDetail[];
  /** Absent on demo leads, both. */
  last_appointment?: LastAppointment | null;
  next_appointment?: NextAppointment | null;
  /** When each step was reached first; absent on demo leads. */
  milestones?: LeadMilestones;
  tab_counts: LeadTabCounts;
  delivery_stage: DeliveryStage | null;
  /** The customer has checked in and not left yet. */
  is_in_showroom: boolean;
  /** When the customer checked in; null when not in the showroom. */
  checked_in_at?: string | null;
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
  /** Leads per choice of the follow-up filter; absent until the backend sends them. */
  follow_up?: Readonly<Record<FollowUp, number>>;
  /** People who can own a lead, for the owner filter. */
  owners: UserSummary[];
}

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
  mobile: string;
  email: string;
  preferred_channel: PreferredChannel | null;
  language_code: string | null;
  email_opt_out: boolean;
  sms_opt_out: boolean;
  store_id: string;
  status_code: LeadStatus;
  source_id: LeadSource;
  subsource_id: string | null;
  campaign_id: string | null;
  lead_type: LeadType | null;
  /** Null uses the pipeline of the purchase type, and its first stage. */
  pipeline_id: string | null;
  stage_id: string | null;
  /** The salesperson; null gives a new lead to the person who creates it. */
  owner_id: string | null;
  bdc_ids: string[];
  finance_advisor_id: string | null;
  purchase_type: PurchaseType | null;
  vehicles: VehicleInterestDto[];
  /** Null amounts are not known yet. */
  profile: LeadProfile;
  payment_frequency: PaymentFrequency;
  max_biweekly_budget: number | null;
  has_trade: YesNo | null;
  cosigner_available: YesNo | null;
  /** YYYY-MM-DD */
  store_visit_date: string | null;
  trade_in: TradeInDto | null;
  note: string;
  /** By the key of the custom column, as text; an empty text clears it. Left out when nothing changed. */
  custom_values?: Record<string, string>;
}

/** Fields of a lead that PATCH /leads/:id can change; the customer is changed on its own profile. */
type LeadFieldsDto = Omit<
  CreateLeadDto,
  | 'customer_id'
  | 'first_name'
  | 'last_name'
  | 'phone'
  | 'mobile'
  | 'email'
  | 'preferred_channel'
  | 'language_code'
  | 'email_opt_out'
  | 'sms_opt_out'
  | 'status_code'
>;

export interface NextActionDto {
  type: NextActionType;
  title: string;
  due_at: string;
}

/**
 * Body of PATCH /leads/:id, the one request that changes a lead; send only what changes (an empty
 * body is 400). A user with only showroom.manage may send appointment, appointmentStatus and
 * showroom. A sold lead never changes (409).
 */
export interface UpdateLeadDto extends Partial<LeadFieldsDto> {
  /**
   * An open status reopens a closed lead. sold closes an open lead with its primary vehicle (the DMS makes
   * the deal); not with work fields (409), and the lead never changes after it.
   */
  status_code?: LeadStatus;
  /** Why the customer bought elsewhere or the lead is junk, up to 500 characters. */
  status_reason?: string;
  is_flagged?: boolean;
  conversation_state?: ConversationState;
  be_back_at?: string | null;
  /** Up to 128 characters. */
  social_lead_id?: string | null;
  /** Ticks a step the dealership added; the work ticks the other steps (409). */
  journey_step?: { code: JourneyStage; is_done: boolean };
  /** Null removes the next action. */
  next_action?: NextActionDto | null;
  /** The current action was done; a done call, message or email marks the lead contacted. */
  next_action_done?: boolean;
  /** Not with appointmentStatus. */
  appointment?: BookAppointmentDto;
  appointment_status?: AppointmentChange;
  showroom?: CheckInDto | CheckOutDto;
  /** Every item set to requested goes to the customer in one email. */
  requested_items?: RequestedItemDto[];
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
