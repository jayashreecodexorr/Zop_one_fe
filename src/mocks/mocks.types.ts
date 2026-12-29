import type { ImportPreview } from '@/modules/imports';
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
import type { SensitiveField } from '@/modules/credit';
import type { Deal } from '@/modules/deals';
import type { ApiKey, ApiRequestLog } from '@/modules/integrations';
import type { Task } from '@/modules/tasks';
import type { OpportunityStage } from '@/modules/opportunities';
import type {
  TenantDetail,
  TenantLocation,
  TenantStatus,
  DmsStatus,
} from '@/modules/admin/tenants';
import type { PlatformUserStatus } from '@/modules/admin/platform-users';
import type { Channel } from '@/shared/types/common.types';
import type { UserSummary } from '@/shared/types/user.types';

/** What a new mock lead is built from; the deal details and location are saved apart. */
export type NewLeadDto = Omit<CreateLeadDto, 'store_id' | 'profile' | 'trade_in' | 'bdc_agent_id'> &
  Partial<Pick<CreateLeadDto, 'bdc_agent_id'>>;

/** A lead with the facts the backend would look up in the database. */
export interface MockLead extends LeadListItem {
  is_untouched: boolean;
  /** Visited the showroom and left without buying. */
  is_be_back: boolean;
  is_in_showroom: boolean;
  store_id: string;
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
  /** Set on Create or Edit Lead; undefined keeps the seeded value. */
  bdc_agent?: UserSummary | null;
}

interface LastVisit {
  starts_at: string;
  purpose: string;
  outcome: 'left' | 'no_show';
}

/** A card of the Phase 1 brief, written onto the lead with this name. */
export interface OpportunitySeed {
  name: string;
  owner: UserSummary | null;
  stage: OpportunityStage;
  vehicle?: string;
  source?: MockLead['source'];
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
  counts: Readonly<Record<OpportunityStage, number>>;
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

/** Year, make, model, trim, image, stock number, kilometres and price. */
export type VehicleSeed = [number, string, string, string, string, string, number, number];

export interface KeyParams {
  key: string;
}

/** One tenant a demo user belongs to, and the locations they see there. */
/** Keys of the default roles of the mock; real roles are rows of the roles table. */
export type RoleKey =
  'OWNER' | 'GENERAL_MANAGER' | 'SALES_MANAGER' | 'SALES' | 'BDC' | 'RECEPTIONIST';

export interface MockRole {
  name: string;
  permissions: Permission[];
}

export interface MockMembership {
  dealer_id: string;
  name: string;
  roleKey: RoleKey;
  /** Null sees every active location, as an owner does. */
  locationIds: string[] | null;
}

/** A dealership as the database keeps it: soft deleted, and counted when it is listed. */
export interface MockTenant extends TenantDetail {
  deletedAt: string | null;
  /** Mock only: older branches of Cardora that the CRM location filter still shows; never sent by the platform APIs. */
  moreLocations?: TenantLocation[];
}

/** A seeded dealership: owner, status, city of its location, users and the ZOP link. */
export interface TenantSeed {
  name: string;
  owner_name: string;
  /** The email of an owner who has a login already. */
  ownerEmail?: string;
  phone: string;
  status: TenantStatus;
  city: string;
  users_count: number;
  dms_status: DmsStatus;
}

export interface TokenParams {
  token: string;
}

/** The dealership a super admin looks at in a read-only view. */
export type ViewedTenant = NonNullable<CurrentUser['tenant']>;

/** Name, email, status and the day of the last login (null: never) of a super admin. */
export type PlatformUserSeed = [string, string, PlatformUserStatus, number | null];

/** The status and fixed message of an error code. */
export interface ApiErrorInfo {
  status: number;
  message: string;
}

/** One line of the audit log of read-only views (the view_sessions table). */
export interface MockViewSession {
  id: string;
  adminId: string;
  dealer_id: string;
  started_at: string;
  /** Null while the view is open. */
  endedAt: string | null;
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

export interface MockTask extends Task {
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

/** The sample sheet of an import type, the same for any file. */
export type ImportSample = Omit<ImportPreview, 'file_id' | 'file_name' | 'type'>;

/** A lead note as stored; isMine is worked out for each user. */
export interface MockNote extends Omit<LeadNote, 'is_mine'> {
  lead_id: string;
  authorId: string;
}

export interface NoteParams extends IdParams {
  note_id: string;
}

export interface ApplicantParams extends IdParams {
  applicant_id: string;
}

/** The full SIN and licence number of an applicant, kept apart and never sent unless revealed. */
export type MockSecrets = Partial<Record<SensitiveField, string>>;

export interface DocumentParams extends IdParams {
  document_id: string;
}
