import type { StageCount } from '@/modules/opportunities';
import type { Tone } from '@/shared/types/common.types';
import type { UserSummary } from '@/shared/types/user.types';

/** Columns of the board of sold deals that are not delivered yet. */
export type DealStage = 'deposit' | 'in_finance' | 'prep' | 'ready';

export type DealStatus = 'open' | 'delivered' | 'cancelled';

export type DealPayment = 'finance' | 'cash' | 'lease';

/** A deal that ZOP DMS made when a lead was marked as sold. */
export interface Deal {
  id: string;
  /** Number of the deal in ZOP DMS, for example "D-10482". */
  dms_number: string;
  /** Null for a deal made in ZOP without a lead in the CRM. */
  lead_id: string | null;
  customer: string;
  vehicle: string;
  stock_number: string;
  owner: UserSummary;
  status: DealStatus;
  stage: DealStage;
  deposit_amount: number;
  is_deposit_paid: boolean;
  payment: DealPayment;
  /** For example "Bank review" or "Approved"; null for cash. */
  finance_status: string | null;
  /** What the shop does now, for example "Detailing". */
  prep_note: string | null;
  delivery_at: string | null;
  sold_at: string;
  delivered_at: string | null;
  cancel_reason: string | null;
}

interface DealKpis {
  /** Deals sold this month, delivered or not. */
  sold_mtd: number;
  pending_delivery: number;
  in_finance: number;
  /** Open deals to deliver this week and deals delivered this week. */
  deliveries_this_week: number;
}

/** Response of GET /deals. Users without leads.viewAll get only their own deals. */
export interface DealList {
  kpis: DealKpis;
  /** Count per column of the open deals. */
  stages: StageCount<DealStage>[];
  items: Deal[];
  tabs: Record<DealStatus, number>;
  /** Last time the CRM read the deals of ZOP DMS. */
  last_sync_at: string;
}

export interface DealsPageProps {
  status: DealStatus;
  /** The column ?stage= opens, for example Deposit from Home. */
  focus: DealStage | undefined;
}

export interface DealStageConfig {
  label: string;
  dot: string;
}

export interface DealTabConfig {
  value: DealStatus;
  label: string;
  href: string;
}

export interface PaymentConfig {
  label: string;
  tone: Tone;
}

export interface DealKpiStripProps {
  list: DealList | undefined;
}

export interface DealBoardProps {
  list: DealList | undefined;
  /** Highlights one column, for example from the pending deposits link of Home. */
  focus: DealStage | undefined;
}

export interface DealCardProps {
  deal: Deal;
}

export interface DealTableProps {
  list: DealList | undefined;
  status: Exclude<DealStatus, 'open'>;
}
