import type { LeadSource } from '@/modules/leads';
import type { UserSummary } from '@/shared/types/user.types';

export type ReportTab = 'sales' | 'sources' | 'funnel' | 'activity';

export type ReportRange = 'this_month' | 'last_month';

/** Query of GET /reports; the location is added as ?locationId, as on every list. */
export interface ReportArgs {
  range: ReportRange;
  owner_id?: string | undefined;
}

export interface ReportKpis {
  sold: number;
  target: number;
  leads: number;
  appointments: number;
  /** Shown of the appointments, in percent. */
  show_rate: number;
  /** Sold of the leads, in percent. */
  close_rate: number;
}

interface SalesRow {
  user: UserSummary;
  sold: number;
  target: number;
}

interface FunnelStep {
  label: string;
  count: number;
}

export interface SourceRow {
  source: LeadSource;
  leads: number;
  appointments: number;
  sold: number;
}

interface ActivityRow {
  user: UserSummary;
  calls: number;
  sms: number;
  emails: number;
  appointments: number;
}

/** Response of GET /reports. Without reports.team every list has only the user's own row. */
export interface Report {
  kpis: ReportKpis;
  sales: SalesRow[];
  funnel: FunnelStep[];
  sources: SourceRow[];
  activity: ActivityRow[];
  /** People the salesperson filter offers; empty without reports.team. */
  salespeople: UserSummary[];
}

export interface ReportsPageProps {
  tab: ReportTab;
}

export interface ReportTabProps {
  report: Report;
}
