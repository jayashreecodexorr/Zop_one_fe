import type { LeadStage } from '@/modules/pipelines';
import type { UserSummary } from '@/shared/types/user.types';

export type FollowUp = 'overdue' | 'no_next_action' | 'missed_appointment';

/**
 * What the columns of the lead list show besides the lead itself. Absent until the backend has
 * pipelines and sends them.
 */
export interface LeadColumnFields extends Partial<LeadStage> {
  /** Helps the owner; reports and sales count for the owner only. */
  secondary_owner?: UserSummary | null;
  /** What the team still owes the lead; empty when nothing is due. */
  follow_up?: FollowUp[];
  lead_type?: string | null;
  store_id?: string;
  store_name?: string;
  mobile?: string | null;
  budget_min?: number | null;
  budget_max?: number | null;
  bdc?: UserSummary[];
  created_at?: string;
  /** The last change or activity. */
  updated_at?: string;
}
