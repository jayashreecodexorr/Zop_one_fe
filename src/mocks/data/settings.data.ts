import { DEMO_ACCOUNTS } from '@/modules/auth';
import type { DealershipProfile, SettingsRole, Team, TeamMember } from '@/modules/settings';
import type { RoleKey } from '../mocks.types';
import type { MockMember } from '../settings.types';
import { LEADS } from './leads.data';
import { ROLES } from './roles.data';
import { USERS } from './users.data';

const HOUR_MS = 3_600_000;
const hoursAgo = (hours: number): string => new Date(Date.now() - hours * HOUR_MS).toISOString();

/** As the backend: an invite lasts 72 hours, and a resend starts them again. */
const INVITE_HOURS = 72;
const OPEN = new Set(['open', 'working', 'nurture']);

export const TEAMS: Team[] = [
  { id: 'team-management', name: 'Management', lead_user_id: USERS.harpreet.id },
  { id: 'team-sales', name: 'Sales', lead_user_id: USERS.devin.id },
  { id: 'team-bdc', name: 'BDC', lead_user_id: USERS.sam.id },
  { id: 'team-front-desk', name: 'Front desk', lead_user_id: null },
];

const roleId = (key: RoleKey): string => key.toLowerCase();

/** The default roles of the dealership, then the custom ones the Owner adds. */
const ROLE_KEYS: RoleKey[] = [
  'OWNER',
  'GENERAL_MANAGER',
  'SALES_MANAGER',
  'SALES',
  'BDC',
  'RECEPTIONIST',
];

export const SETTINGS_ROLES: SettingsRole[] = ROLE_KEYS.map((key) => ({
  id: roleId(key),
  name: ROLES[key].name,
  is_custom: false,
  is_locked: key === 'OWNER',
  permissions: ROLES[key].permissions,
}));

export const MEMBERS: MockMember[] = [
  {
    user: USERS.harpreet,
    email: DEMO_ACCOUNTS.owner.email,
    role_id: roleId('OWNER'),
    team_ids: ['team-management'],
    status: 'active',
    last_active_at: hoursAgo(0.2),
    invitedAt: null,
  },
  {
    user: USERS.priya,
    email: DEMO_ACCOUNTS.manager.email,
    role_id: roleId('SALES_MANAGER'),
    team_ids: ['team-management'],
    status: 'active',
    last_active_at: hoursAgo(3),
    invitedAt: null,
  },
  ...[USERS.devin, USERS.laura, USERS.vivek].map((user) => ({
    user,
    email: `${user.name.split(' ')[0]?.toLowerCase()}@cardora.example`,
    role_id: roleId('SALES'),
    team_ids: ['team-sales'],
    status: 'active' as const,
    last_active_at: hoursAgo(26),
    invitedAt: null,
  })),
  {
    user: USERS.sam,
    email: DEMO_ACCOUNTS.bdc.email,
    role_id: roleId('BDC'),
    team_ids: ['team-bdc'],
    status: 'active',
    last_active_at: hoursAgo(5),
    invitedAt: null,
  },
  {
    user: USERS.mia,
    email: DEMO_ACCOUNTS.receptionist.email,
    role_id: roleId('RECEPTIONIST'),
    team_ids: ['team-front-desk'],
    // She has not set her password yet; the demo login still lets her in
    status: 'invited',
    last_active_at: null,
    invitedAt: hoursAgo(48),
  },
];

/** Open leads the member owns: open, working or nurture. */
export const openLeadsOf = (userId: string) =>
  LEADS.filter(({ owner, status_code: status }) => owner?.id === userId && OPEN.has(status));

export const toTeamMember = (member: MockMember): TeamMember => {
  const role = SETTINGS_ROLES.find(({ id }) => id === member.role_id);
  const { invitedAt } = member;
  return {
    id: member.user.id,
    name: member.user.name,
    email: member.email,
    role_id: member.role_id,
    role_name: role?.name ?? '',
    is_locked: role?.is_locked ?? false,
    team_ids: member.team_ids,
    status: member.status,
    last_active_at: member.last_active_at,
    open_leads_count: openLeadsOf(member.user.id).length,
    invite:
      member.status === 'invited' && invitedAt
        ? {
            sent_at: invitedAt,
            expires_at: new Date(
              new Date(invitedAt).getTime() + INVITE_HOURS * HOUR_MS,
            ).toISOString(),
          }
        : null,
  };
};

/** Which lead sources make new leads; Referral is off until the program starts. */
export const PROFILE: DealershipProfile = {
  name: 'Cardora Group',
  legal_name: 'Cardora Automotive Group Inc.',
  owner_name: USERS.harpreet.name,
  phone: '(905) 555-0100',
  email: 'hello@cardora.example',
  website: 'cardora.example',
  address: '8 Coachworks Cres, Brampton, ON L6T 5P9',
  timezone: 'America/Toronto (ET)',
  currency: 'CAD',
  tax_rate: 'HST 13%',
};
