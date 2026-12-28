import type { LeadSource } from '@/modules/leads';
import type { MemberStatus } from '@/modules/settings';
import type { UserSummary } from '@/shared/types/user.types';

/** A member of the team as the users and memberships tables keep them. */
export interface MockMember {
  user: UserSummary;
  email: string;
  role_id: string;
  team_ids: string[];
  status: MemberStatus;
  last_active_at: string | null;
  /** When the open invite was sent; null once joined. */
  invitedAt: string | null;
}

/** Leads, appointments and sold of one lead source this month. */
export interface SourceStat {
  source: LeadSource;
  leads: number;
  appointments: number;
  sold: number;
}

/** Work of one salesperson in one location this month. */
export interface PersonStat {
  user: UserSummary;
  location_id: string;
  leads: number;
  contacted: number;
  appointments: number;
  shown: number;
  calls: number;
  sms: number;
  emails: number;
}
