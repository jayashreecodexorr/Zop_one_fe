import { useGetMeQuery } from '@/modules/auth';
import { Avatar } from '@/shared/components/ui/avatar';
import { Badge } from '@/shared/components/ui/badge';
import { Table } from '@/shared/components/ui/table';
import { useCan } from '@/modules/auth';
import { formatAgo, formatShort } from '@/shared/utils/format-date';
import { MEMBER_STATUSES, SETTINGS_TEXT, TEAM_HEADERS } from '../settings.constants';
import type { MembersTableProps, TeamMember } from '../settings.types';
import { actionsOf, daysLeft } from '../settings.utils';
import { MemberActionsMenu } from './member-actions-menu';

const CELL = 'px-1.5 py-2';

/** "Sent Dec 21 · expires in 5 days" under the Invited badge. */
const inviteText = ({ invite }: TeamMember): string | null => {
  if (!invite) return null;
  const days = daysLeft(invite.expires_at);
  const expiry = days > 0 ? SETTINGS_TEXT.EXPIRES_IN(days) : SETTINGS_TEXT.EXPIRED;
  return `${SETTINGS_TEXT.SENT} ${formatShort(invite.sent_at)} · ${expiry}`;
};

export function MembersTable({ team, members, onAction }: MembersTableProps) {
  const { data: me } = useGetMeQuery();
  const canChat = useCan('teamChat.view');
  const teamNames = (member: TeamMember) =>
    team.teams
      .filter(({ id }) => member.team_ids.includes(id))
      .map(({ name }) => name)
      .join(', ') || SETTINGS_TEXT.NO_TEAM;

  return (
    <Table headers={TEAM_HEADERS} sort={undefined} onSort={() => undefined} isFlush>
      {members.map((member) => {
        const isMe = member.id === me?.id;
        const status = MEMBER_STATUSES[member.status];
        const invite = inviteText(member);
        return (
          <tr
            key={member.id}
            className={member.status === 'disabled' ? 'text-muted' : 'hover:bg-slate-50'}
          >
            <td className={`${CELL} pl-3`}>
              <span className="flex items-center gap-2">
                <Avatar name={member.name} size="sm" />
                <span>
                  <span className="block font-medium">
                    {member.name}
                    {isMe && <span className="text-muted font-normal"> ({SETTINGS_TEXT.YOU})</span>}
                  </span>
                  <span className="text-muted">{member.email}</span>
                </span>
              </span>
            </td>
            <td className={CELL}>
              <Badge tone="primary">{member.role_name}</Badge>
            </td>
            <td className={CELL}>{teamNames(member)}</td>
            <td className={CELL}>
              <Badge tone={status.tone}>{status.label}</Badge>
              {invite && <span className="text-muted mt-0.5 block text-caption">{invite}</span>}
            </td>
            <td className={CELL}>{member.open_leads_count}</td>
            <td className={`${CELL} text-muted`}>
              {member.last_active_at ? formatAgo(member.last_active_at) : SETTINGS_TEXT.NEVER}
            </td>
            <td className={`${CELL} pr-2`}>
              <MemberActionsMenu
                member={member}
                actions={actionsOf(member, isMe, canChat)}
                onAction={(action) => onAction(member, action)}
              />
            </td>
          </tr>
        );
      })}
    </Table>
  );
}
