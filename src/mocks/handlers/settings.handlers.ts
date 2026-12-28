import { http } from 'msw';
import type {
  CreateRoleDto,
  DisableMemberDto,
  InviteUserDto,
  ReassignLeadsDto,
  TeamDto,
  UpdateMemberDto,
} from '@/modules/settings';
import {
  MEMBERS,
  openLeadsOf,
  PROFILE,
  SETTINGS_ROLES,
  TEAMS,
  toTeamMember,
} from '../data/settings.data';
import { can } from '../data/scope.data';
import { crmUserOf } from '../data/users.data';
import { apiUrl, created, failure, notFound, success } from '../mock-utils';
import type { IdParams } from '../mocks.types';
import { clearEnded, DISABLED_REASON, endSessionsOf, ROLE_CHANGED_REASON } from './session';

const memberOf = (id: string) => MEMBERS.find(({ user }) => user.id === id);
const isTeamId = (id: string) => TEAMS.some((team) => team.id === id);

/** Moves the open leads of a member to an active member; the count of moved leads. */
const moveLeads = (fromId: string, toId: string): number | string => {
  const target = memberOf(toId);
  if (!target || target.status !== 'active' || toId === fromId) {
    return 'Choose another active member';
  }
  const leads = openLeadsOf(fromId);
  leads.forEach((lead) => {
    lead.owner = target.user;
  });
  return leads.length;
};

/** Sets the members of a team from its member list. */
const setTeamMembers = (teamId: string, memberIds: string[]) => {
  MEMBERS.forEach((member) => {
    const isIn = memberIds.includes(member.user.id);
    const others = member.team_ids.filter((id) => id !== teamId);
    member.team_ids = isIn ? [...others, teamId] : others;
  });
};

const teamError = (
  { name, lead_user_id: leadUserId, member_ids: memberIds }: TeamDto,
  teamId?: string,
): string | null => {
  const trimmed = name.trim();
  if (!trimmed || trimmed.length > 40) return 'Enter a team name of up to 40 characters';
  if (
    TEAMS.some(
      ({ id, name: other }) => id !== teamId && other.toLowerCase() === trimmed.toLowerCase(),
    )
  ) {
    return 'A team with this name exists';
  }
  if (leadUserId && !memberIds.includes(leadUserId)) return 'The team lead must be a member';
  return memberIds.every((id) => memberOf(id)) ? null : 'Unknown member';
};

export const settingsHandlers = [
  http.get<never>(apiUrl('/settings/team'), ({ request }) => {
    const team = {
      members: MEMBERS.map(toTeamMember),
      roles: SETTINGS_ROLES.map(({ id, name }) => ({ id, name })),
      teams: TEAMS,
    };
    return can(request, 'users.invite') ? success(team) : failure('FORBIDDEN');
  }),
  http.post<never, InviteUserDto>(apiUrl('/settings/team/invites'), async ({ request }) => {
    const { name, email, role_id: roleId, team_ids: teamIds } = await request.json();
    if (!name.trim() || !email.includes('@') || !SETTINGS_ROLES.some(({ id }) => id === roleId)) {
      return failure('VALIDATION_FAILED');
    }
    if (!teamIds.every(isTeamId)) return failure('VALIDATION_FAILED', 'Unknown team');
    const address = email.trim().toLowerCase();
    if (MEMBERS.some((member) => member.email === address)) {
      return failure('ALREADY_EXISTS', 'This email is already on the team');
    }
    const member = {
      user: { id: `user-${MEMBERS.length + 1}`, name: name.trim(), title: '' },
      email: address,
      role_id: roleId,
      team_ids: teamIds,
      status: 'invited' as const,
      last_active_at: null,
      invitedAt: new Date().toISOString(),
    };
    MEMBERS.push(member);
    return created(toTeamMember(member), 'Invite sent');
  }),
  http.patch<IdParams, UpdateMemberDto>(
    apiUrl('/settings/team/:id'),
    async ({ params, request }) => {
      const { role_id: roleId, team_ids: teamIds } = await request.json();
      const member = memberOf(params.id);
      if (!member) return notFound();
      const isLocked = toTeamMember(member).is_locked;
      if (roleId !== undefined && roleId !== member.role_id && isLocked) {
        return failure('INVALID_STATE', 'This member keeps the full-access role');
      }
      if (roleId !== undefined && !SETTINGS_ROLES.some(({ id }) => id === roleId)) {
        return failure('VALIDATION_FAILED');
      }
      if (teamIds && !teamIds.every(isTeamId)) return failure('VALIDATION_FAILED', 'Unknown team');
      // Another role signs the member out, so the new permissions start with the next login
      if (roleId && roleId !== member.role_id && member.user.id !== crmUserOf(request).id) {
        endSessionsOf(member.user.id, ROLE_CHANGED_REASON);
      }
      if (roleId) member.role_id = roleId;
      if (teamIds) member.team_ids = teamIds;
      return success(toTeamMember(member), 'Access saved');
    },
  ),
  http.post<IdParams>(apiUrl('/settings/team/:id/resend'), ({ params }) => {
    const member = memberOf(params.id);
    if (!member) return notFound();
    if (member.status !== 'invited') return failure('INVALID_STATE', 'This user already joined');
    member.invitedAt = new Date().toISOString();
    return success(toTeamMember(member), 'Invite sent again');
  }),
  http.delete<IdParams>(apiUrl('/settings/team/:id/invite'), ({ params }) => {
    const index = MEMBERS.findIndex(({ user }) => user.id === params.id);
    if (index < 0) return notFound();
    if (MEMBERS[index]?.status !== 'invited') {
      return failure('INVALID_STATE', 'Only an open invite can be cancelled');
    }
    MEMBERS.splice(index, 1);
    return success(null, 'Invite cancelled');
  }),
  http.post<IdParams, ReassignLeadsDto>(
    apiUrl('/settings/team/:id/reassign-leads'),
    async ({ params, request }) => {
      if (!memberOf(params.id)) return notFound();
      const { to_user_id: toUserId } = await request.json();
      const moved = moveLeads(params.id, toUserId);
      if (typeof moved === 'string') return failure('VALIDATION_FAILED', moved);
      return success({ moved }, `${moved} open leads moved`);
    },
  ),
  // Deactivated members cannot sign in; their notes and activity stay. Nobody deactivates themselves
  http.post<IdParams, DisableMemberDto>(
    apiUrl('/settings/team/:id/disable'),
    async ({ params, request }) => {
      const member = memberOf(params.id);
      if (!member) return notFound();
      if (member.user.id === crmUserOf(request).id) {
        return failure('INVALID_STATE', 'You cannot deactivate yourself');
      }
      if (toTeamMember(member).is_locked) {
        return failure('INVALID_STATE', 'This member cannot be deactivated');
      }
      if (member.status === 'disabled') return failure('INVALID_STATE', 'Already deactivated');
      const { reassign_to_id: reassignToId } = await request.json();
      if (reassignToId) {
        const moved = moveLeads(member.user.id, reassignToId);
        if (typeof moved === 'string') return failure('VALIDATION_FAILED', moved);
      }
      member.status = 'disabled';
      // Every session ends: the next request of the member is refused
      endSessionsOf(member.user.id, DISABLED_REASON);
      return success(toTeamMember(member), 'Member deactivated');
    },
  ),
  // A member who never joined goes back to invited, the others to active
  http.post<IdParams>(apiUrl('/settings/team/:id/enable'), ({ params }) => {
    const member = memberOf(params.id);
    if (!member) return notFound();
    if (member.status !== 'disabled') return failure('INVALID_STATE', 'Not deactivated');
    member.status = member.last_active_at ? 'active' : 'invited';
    clearEnded(member.user.id);
    return success(toTeamMember(member), 'Member enabled');
  }),
  http.post<never, TeamDto>(apiUrl('/settings/teams'), async ({ request }) => {
    const body = await request.json();
    const error = teamError(body);
    if (error) return failure('VALIDATION_FAILED', error);
    const team = {
      id: crypto.randomUUID(),
      name: body.name.trim(),
      lead_user_id: body.lead_user_id,
    };
    TEAMS.push(team);
    setTeamMembers(team.id, body.member_ids);
    return created(team, 'Team saved');
  }),
  http.patch<IdParams, TeamDto>(apiUrl('/settings/teams/:id'), async ({ params, request }) => {
    const team = TEAMS.find(({ id }) => id === params.id);
    if (!team) return notFound();
    const body = await request.json();
    const error = teamError(body, team.id);
    if (error) return failure('VALIDATION_FAILED', error);
    Object.assign(team, { name: body.name.trim(), lead_user_id: body.lead_user_id });
    setTeamMembers(team.id, body.member_ids);
    return success(team, 'Team saved');
  }),
  http.get<never>(apiUrl('/settings/roles'), ({ request }) =>
    can(request, 'roles.manage') ? success([...SETTINGS_ROLES]) : failure('FORBIDDEN'),
  ),
  http.post<never, CreateRoleDto>(apiUrl('/settings/roles'), async ({ request }) => {
    const { name, permissions } = await request.json();
    if (!name.trim()) return failure('VALIDATION_FAILED');
    if (SETTINGS_ROLES.some((role) => role.name.toLowerCase() === name.trim().toLowerCase())) {
      return failure('ALREADY_EXISTS', 'A role with this name exists');
    }
    const role = {
      id: `custom-${SETTINGS_ROLES.length + 1}`,
      name: name.trim(),
      is_custom: true,
      is_locked: false,
      permissions,
    };
    SETTINGS_ROLES.push(role);
    return created(role, 'Role added');
  }),
  http.patch<IdParams, CreateRoleDto>(
    apiUrl('/settings/roles/:id'),
    async ({ params, request }) => {
      if (!can(request, 'roles.manage')) return failure('FORBIDDEN');
      const role = SETTINGS_ROLES.find(({ id }) => id === params.id);
      if (!role) return notFound();
      if (role.is_locked) return failure('INVALID_STATE', 'This role cannot change');
      const { name, permissions } = await request.json();
      const taken = SETTINGS_ROLES.some(
        (other) => other !== role && other.name.toLowerCase() === name.trim().toLowerCase(),
      );
      if (!name.trim()) return failure('VALIDATION_FAILED');
      if (taken) return failure('ALREADY_EXISTS', 'A role with this name exists');
      role.name = name.trim();
      // The demo users share this list, so their menus follow the change
      role.permissions.splice(0, role.permissions.length, ...permissions);
      return success(role, 'Role saved');
    },
  ),
  http.get(apiUrl('/settings/profile'), () => success(PROFILE)),
];
