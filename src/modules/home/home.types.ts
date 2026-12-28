import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { DealStage } from '@/modules/deals';
import type { LeadSource } from '@/modules/leads';
import type { OpportunityStage, StageCount } from '@/modules/opportunities';
import type { Tone } from '@/shared/types/common.types';

/** The deal board of Deals, and the deals handed over today. */
export type HomeDealStage = DealStage | 'delivered_today';

/** What makes an opportunity worth working on now; the backend decides it. */
export type PrioritySignal = 'high_intent' | 'test_drive_done' | 'numbers' | 'in_market';

/** The one step the salesperson should take next on a priority opportunity. */
export type PriorityAction = 'send_quote' | 'call' | 'mark_sold' | 'confirm';

export interface SalesKpis {
  sold: number;
  sold_target: number;
  opportunities: number;
  /** Percent change of new opportunities against the 7 days before. */
  opportunities_change: number;
  appointments_today: number;
  test_drives_today: number;
  in_finance: number;
  /** Sold, not delivered yet. */
  pending_delivery: number;
}

export type ActionPlanKey =
  'overdue' | 'newLeads' | 'confirmAppointments' | 'noNextAction' | 'pendingDeposits';

interface ActionPlan extends Record<ActionPlanKey, number> {
  /** Leads waiting in the user's queue: overdue plus new. */
  queue: number;
}

interface ScheduleItem {
  id: string;
  lead_id: string;
  starts_at: string;
  customer: string;
  purpose: string;
  vehicle: string;
  is_confirmed: boolean;
}

export interface PriorityOpportunity {
  lead_id: string;
  name: string;
  phone: string;
  vehicle: string;
  signal: PrioritySignal;
  action: PriorityAction;
}

/** Response of GET /home/sales: the numbers of the user who is logged in. */
export interface SalesHomeData {
  kpis: SalesKpis;
  action_plan: ActionPlan;
  schedule: ScheduleItem[];
  priorities: PriorityOpportunity[];
  opportunity_pipeline: StageCount<OpportunityStage>[];
  deal_pipeline: StageCount<HomeDealStage>[];
}

export interface TeamKpis {
  sold: number;
  sold_target: number;
  open_opportunities: number;
  unassigned_leads: number;
  appointments_today: number;
  in_showroom: number;
  pending_delivery: number;
}

interface LeaderboardRow {
  user_id: string;
  name: string;
  open_leads: number;
  appointments_today: number;
  sold: number;
  target: number;
  overdue: number;
  first_response_minutes: number;
}

export interface UnassignedLead {
  id: string;
  name: string;
  source: LeadSource;
  vehicle: string;
  created_at: string;
}

export type AttentionKey = 'overdue' | 'noNextAction' | 'unconfirmedToday' | 'numbersStale';

/** Response of GET /home/team (permission reports.team): the whole team of the chosen locations. */
export interface TeamHomeData {
  kpis: TeamKpis;
  leaderboard: LeaderboardRow[];
  unassigned: UnassignedLead[];
  attention: Record<AttentionKey, number>;
  opportunity_pipeline: StageCount<OpportunityStage>[];
  deal_pipeline: StageCount<HomeDealStage>[];
}

/** A count that opens the leads list with the same filter. */
export interface LeadCountLink<T extends string> {
  key: T;
  label: string;
  tone: Tone;
  query: Record<string, string>;
  /** Adds the user as owner to the filter. */
  isMineOnly?: boolean;
  /** Opens another page than the leads list. */
  href?: string;
}

export interface LeadCountListProps<T extends string> {
  items: readonly LeadCountLink<T>[];
  counts: Readonly<Record<T, number>>;
}

export interface KpiTile {
  label: string;
  value: ReactNode;
  hint: ReactNode;
  icon: LucideIcon;
  tone: Tone;
  /** Draws a bar of value against max. */
  progress?: { value: number; max: number };
}

export interface HomeCardProps {
  title: string;
  icon: LucideIcon;
  action?: ReactNode;
  isLoading: boolean;
  isEmpty?: boolean;
  emptyText?: string;
  /** Height of the loading blocks. */
  rows?: number;
  id?: string;
  children: ReactNode;
}

export interface KpiGridProps {
  tiles: KpiTile[] | undefined;
}

export interface ActionPlanCardProps {
  plan: ActionPlan | undefined;
}

export interface ScheduleCardProps {
  schedule: ScheduleItem[] | undefined;
}

export interface PriorityCardProps {
  priorities: PriorityOpportunity[] | undefined;
}

export interface PipelineCardProps {
  title: string;
  href: string;
  stages: { label: string; count: number }[] | undefined;
}

export interface LeaderboardCardProps {
  rows: LeaderboardRow[] | undefined;
}

export interface UnassignedCardProps {
  leads: UnassignedLead[] | undefined;
}

export interface AttentionCardProps {
  attention: TeamHomeData['attention'] | undefined;
}

export interface HomeViewProps {
  firstName: string;
}
