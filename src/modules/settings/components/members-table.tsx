import { useCan, useGetMeQuery } from '@/modules/auth';
import { ListTable } from '@/modules/views';
import { Avatar } from '@/shared/components/ui/avatar';
import { Badge } from '@/shared/components/ui/badge';
import type { TableCells } from '@/shared/components/ui/data-table.types';
import { dayOrDash } from '@/shared/utils/display-value';
import { formatAgo, formatShort } from '@/shared/utils/format-date';
import { MEMBER_STATUSES, SETTINGS_TEXT } from '../settings.constants';
import type { MembersTableProps, TeamMember } from '../settings.types';
import { actionsOf, daysLeft } from '../settings.utils';
import { MemberActionsMenu } from './member-actions-menu';

/** "Sent Dec 21 · expires in 5 days" under the Invited badge. */
const inviteText = ({ invite }: TeamMember): string | null => {
  if (!invite) return null;
  const days = daysLeft(invite.expires_at);
  const expiry = days > 0 ? SETTINGS_TEXT.EXPIRES_IN(days) : SETTINGS_TEXT.EXPIRED;
  return `${SETTINGS_TEXT.SENT} ${formatShort(invite.sent_at)} · ${expiry}`;
};

/** The users with the columns the viewer chose; the actions always stand last. */
export function MembersTable({ team, members, onAction }: MembersTableProps) {
  const { data: me } = useGetMeQuery();
  const canChat = useCan('teamChat.view');
  const cells: TableCells<TeamMember> = {
    user: ({ id, name, email }) => (
      <span className="flex items-center gap-2">
        <Avatar name={name} size="sm" />
        <span>
          <span className="block font-medium">
            {name}
            {id === me?.id && (
              <span className="text-muted font-normal"> ({SETTINGS_TEXT.YOU})</span>
            )}
          </span>
          <span className="text-muted">{email}</span>
        </span>
      </span>
    ),
    role_name: ({ role_name: role }) => <Badge tone="primary">{role}</Badge>,
    teams: ({ team_ids: teamIds }) =>
      team?.teams
        .filter(({ id }) => teamIds.includes(id))
        .map(({ name }) => name)
        .join(', ') || SETTINGS_TEXT.NO_TEAM,
    status: (member) => {
      const { tone, label } = MEMBER_STATUSES[member.status];
      const invite = inviteText(member);
      return (
        <>
          <Badge tone={tone}>{label}</Badge>
          {invite && <span className="text-muted mt-0.5 block text-caption">{invite}</span>}
        </>
      );
    },
    last_active_at: ({ last_active_at: at }) => (
      <span className="text-muted">{at ? formatAgo(at) : SETTINGS_TEXT.NEVER}</span>
    ),
    invite_sent_at: ({ invite }) => dayOrDash(invite?.sent_at ?? null),
  };

  return (
    <ListTable
      list="users"
      rows={members}
      idOf={({ id }) => id}
      cells={cells}
      isMuted={({ status }) => status === 'disabled'}
      rowEnd={{
        label: SETTINGS_TEXT.ACTIONS_HEADER,
        cell: (member) => (
          <MemberActionsMenu
            member={member}
            actions={actionsOf(member, member.id === me?.id, canChat)}
            onAction={(action) => onAction?.(member, action)}
          />
        ),
      }}
      isFlush
    />
  );
}
