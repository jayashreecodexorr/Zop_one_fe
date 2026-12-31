import type { SavedFilterBase, SavedFilterList } from '@/modules/saved-filters';
import type { CreateCustomColumnDto } from '@/modules/views';
import type { CurrentUser, Permission } from '@/modules/auth';
import type { ConversationSummary } from '@/modules/conversations';
import type {
  CreateLeadDto,
  FollowUp,
  LeadListItem,
  LeadLogEntry,
  LeadNote,
} from '@/modules/leads';
import type { QueueReason } from '@/modules/bdc-queue';
import type { CallLog } from '@/modules/calls';
import type { Deal } from '@/modules/deals';
import type { ApiKey, ApiRequestLog } from '@/modules/integrations';
import type { Pipeline } from '@/modules/pipelines';
import type { Task } from '@/modules/tasks';
import type { Channel } from '@/shared/types/common.types';
import type { UserSummary } from '@/shared/types/user.types';

export type MockTenant = NonNullable<CurrentUser['tenant']>;

/** What a new mock lead is built from; the team, deal details and location are saved apart. */
export type NewLeadDto = Pick<
  CreateLeadDto,
  | 'customer_id'
  | 'first_name'
  | 'last_name'
  | 'phone'
  | 'email'
  | 'source_id'
  | 'subsource_id'
  | 'campaign_id'
  | 'lead_type'
  | 'purchase_type'
  | 'vehicles'
  | 'note'
> & { is_in_showroom: boolean };

/** A lead with the facts the backend would look up in the database. */
/** A column the dealership added to a list. */
export interface MockCustomColumn extends CreateCustomColumnDto {
  key: string;
}

export interface MockLead extends Omit<LeadListItem, 'journey' | 'follow_up'> {
  is_untouched: boolean;
  /** Visited the showroom and left without buying. */
  is_be_back: boolean;
  is_in_showroom: boolean;
  /** Missing on a lead that was seeded in the showroom. */
  checked_in_at?: string | null;
  store_id: string;
  /** Seeds what is due; the list works it out with the next action. */
  follow_up: FollowUp | null;
  /** The activity: the seeded history, then every change made in the demo. */
  log: LeadLogEntry[];
  stage_days: number;
  /** Seeds the flag of the lead (isFlagged), which the board shows as hot. */
  is_hot: boolean;
  /** The text typed when the lead was lost or marked junk. */
  lost_reason: string | null;
  /** When the lead was lost or sold. */
  closed_at: string | null;
  /** Out with a salesperson on a test drive, while in the showroom. */
  is_on_test_drive: boolean;
  /** The last visit that ended: the customer left, or did not come. */
  last_visit: LastVisit | null;
  /** When a lead was made in the demo; the seeded ones use their last activity. */
  created_at?: string;
  /** Chosen on the form; without them they follow the purchase type and the work. */
  pipeline_id?: string | null;
  stage_id?: string | null;
  /** The stages ticked by hand. */
  ticked_stages?: string[];
  /** Set when the BDC agents were changed; undefined keeps the seeded one. */
  bdc?: UserSummary[];
}

/** A pipeline as stored; the number of its leads is counted on each answer. */
export type SavedPipeline = Omit<Pipeline, 'leads_count'>;

/** The part of the lead form that says who works on the lead and where it is. */
export type AssignLeadFields = Partial<
  Pick<CreateLeadDto, 'owner_id' | 'pipeline_id' | 'stage_id'>
>;

interface LastVisit {
  starts_at: string;
  purpose: string;
  outcome: 'left' | 'no_show';
}

/** A card of the Phase 1 brief, written onto the lead with this name. */
/** A column of the demo board. */
export type DemoColumn = 'created' | 'contacted' | 'appointment' | 'visit' | 'numbers';

export interface OpportunitySeed {
  name: string;
  owner: UserSummary | null;
  stage: DemoColumn;
  vehicle?: string;
  source_id?: MockLead['source_id'];
  stage_days?: number;
  is_hot?: boolean;
  /** Undefined keeps the lead's own next action; null removes it. */
  next_action?: MockLead['next_action'];
  appointment?: MockLead['appointment'];
  is_in_showroom?: boolean;
  is_on_test_drive?: boolean;
  last_visit?: LastVisit;
}

/** How many open leads of one group stand in each column, and who owns them. */
export interface PipelinePlan {
  counts: Readonly<Record<DemoColumn, number>>;
  owners: readonly (UserSummary | null)[];
  /** The first leads of New stay unassigned. */
  unassigned?: number;
}

export interface MockConversation extends ConversationSummary {
  owner_id: string | undefined;
}

export interface ConversationSeed {
  name: string;
  channel: Channel;
  last_message: string;
  at: string;
  unread_count: number;
}

export interface IdParams {
  id: string;
}

export interface KeyParams {
  key: string;
}

/** Year, make, model, trim, image, stock number, kilometres and price. */
export type VehicleSeed = [number, string, string, string, string, string, number, number];

export interface KeyParams {
  key: string;
}

/** Keys of the default roles of the mock; real roles are rows of the roles table. */
export type RoleKey =
  'OWNER' | 'GENERAL_MANAGER' | 'SALES_MANAGER' | 'SALES' | 'BDC' | 'RECEPTIONIST';

export interface MockRole {
  name: string;
  permissions: Permission[];
}

/** The status and fixed message of an error code. */
export interface ApiErrorInfo {
  status: number;
  message: string;
}

/** A deal with the facts the mock needs to scope and plan it. */
export interface MockDeal extends Deal {
  location_id: string;
  /** Who hands over the car; the salesperson unless someone else is on the calendar. */
  delivery_host: UserSummary;
}

/** Deals of one salesperson in one location: delivered this month, last month and before. */
export interface DealPlan {
  owner: UserSummary;
  location_id: string;
  thisMonth: number;
  lastMonth: number;
  earlier: number;
  cancelled: number;
}

/** A monthly sales target of one salesperson in one location; "2026-12" is the month. */
export interface MockTarget {
  month: string;
  location_id: string;
  user: UserSummary;
  target: number;
}

/** One open deal of the brief. */
export interface OpenDealSeed extends Pick<
  Deal,
  | 'dms_number'
  | 'customer'
  | 'vehicle'
  | 'stock_number'
  | 'stage'
  | 'deposit_amount'
  | 'is_deposit_paid'
  | 'payment'
  | 'finance_status'
  | 'prep_note'
> {
  delivery_at: string;
  /** Someone else on the calendar hands over the car. */
  host?: UserSummary;
}

export interface MockTask extends Omit<Task, 'task_type'> {
  location_id: string;
}

/** One seeded task: type, title, customer, day from today and time. */
export type TaskSeed = [Task['type'], string, string, number, string];

/** Tasks done this week and the percent done on time. */
export type TaskStat = readonly [completed: number, onTimeRate: number];

/** A lead in someone's call queue. */
export interface MockQueueEntry {
  lead_id: string;
  worker: UserSummary;
  reason: QueueReason;
  since: string;
  attempt: number;
  retry_at: string | null;
}

/** Customer name, reason, hours waiting, attempt and retry time ("HH:MM") of a seeded entry. */
export type QueueSeed = [string, QueueReason, number, number, string | null];

/** Customer, direction, status, seconds, minutes ago and outcome of a seeded call. */
export type CallSeed = [
  string | null,
  CallLog['direction'],
  CallLog['status'],
  number,
  number,
  string | null,
];

/** A partner API key as the mock keeps it; the status is worked out on each answer. */
export type MockApiKey = Omit<ApiKey, 'status'>;

/** Method, path, status, duplicate, result, request body and response body of a demo request. */
export type MockRequestTemplate = [
  ApiRequestLog['method'],
  string,
  number,
  boolean,
  string,
  unknown,
  unknown,
];

/** A lead note as stored; isMine is worked out for each user. */
export interface MockNote extends Omit<LeadNote, 'is_mine'> {
  lead_id: string;
  authorId: string;
}

export interface NoteParams extends IdParams {
  note_id: string;
}

/** A saved filter as the demo keeps it, with the filters and the sort of its list. */
export interface MockSavedFilter extends SavedFilterBase {
  list?: SavedFilterList;
}
