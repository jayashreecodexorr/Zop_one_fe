import type { Permission } from '@/modules/auth';
import type { SelectOption } from '@/shared/types/common.types';
import type { MemberAction, PermissionRow, TeamList, TeamMember } from './settings.types';

/** True when the permissions of a role tick a row of the matrix. */
export const isGranted = (permissions: readonly Permission[], row: PermissionRow): boolean =>
  row.needs.every((permission) => permissions.includes(permission)) &&
  !(row.without && permissions.includes(row.without));

const DAY_MS = 86_400_000;

/** Whole days left of an invite, 0 when it ran out. */
export const daysLeft = (expiresAt: string, now = Date.now()): number =>
  Math.max(0, Math.ceil((new Date(expiresAt).getTime() - now) / DAY_MS));

/**
 * What the user can do with a member: the full-access member is only edited, an invite is resent
 * or cancelled, nobody messages or deactivates themselves.
 */
export const actionsOf = (member: TeamMember, isMe: boolean, canChat: boolean): MemberAction[] => {
  const canMessage = !isMe && canChat && member.status === 'active';
  const reassign: MemberAction[] = member.open_leads_count > 0 ? ['Reassign open leads'] : [];
  if (member.status === 'invited') return ['Edit', 'Resend invite', 'Cancel invite'];
  if (member.status === 'disabled') return [...reassign, 'Enable'];
  if (member.is_locked) return canMessage ? ['Edit', 'Message'] : ['Edit'];
  return [
    'Edit',
    ...(canMessage ? (['Message'] as const) : []),
    'Change role',
    'Change team',
    ...reassign,
    ...(isMe ? [] : (['Deactivate'] as const)),
  ];
};

/** Active members other than this one, who can take its open leads. */
export const reassignTargets = (team: TeamList, member: TeamMember): SelectOption<string>[] =>
  team.members
    .filter(({ id, status }) => id !== member.id && status === 'active')
    .map(({ id, name }) => ({ value: id, label: name }));
