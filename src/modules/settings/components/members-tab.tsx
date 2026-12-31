import { useState } from 'react';
import { useOpenDirectChatMutation } from '@/modules/team-chat';
import { TableMenu } from '@/modules/views';
import { FilterSelect } from '@/shared/components/ui/select';
import { Tabs } from '@/shared/components/ui/tabs';
import { ROUTES } from '@/shared/constants/routes.constants';
import { useAppRouter } from '@/shared/hooks/use-app-router';
import { notify } from '@/shared/utils/notify';
import { useEnableMemberMutation, useResendInviteMutation } from '../settings.api';
import { DIALOG_OF, MEMBER_STATUS_FILTERS, SETTINGS_TEXT } from '../settings.constants';
import type {
  MemberAction,
  MemberFilters,
  OpenMemberDialog,
  TeamListProps,
  TeamMember,
} from '../settings.types';
import { CancelInviteDialog } from './cancel-invite-dialog';
import { DeactivateDialog } from './deactivate-dialog';
import { InviteUserDialog } from './invite-user-dialog';
import { MembersTable } from './members-table';
import { ReassignLeadsDialog } from './reassign-leads-dialog';

/** Status chips with role and team filters, and the members table. */
export function MembersTab({ team }: TeamListProps) {
  const [filters, setFilters] = useState<MemberFilters>({
    status: 'all',
    role_id: undefined,
    teamId: undefined,
  });
  const [dialog, setDialog] = useState<OpenMemberDialog>();
  const [resend] = useResendInviteMutation();
  const [enable] = useEnableMemberMutation();
  const [openDirect] = useOpenDirectChatMutation();
  const router = useAppRouter();

  const byRoleAndTeam = team.members.filter(
    ({ role_id: roleId, team_ids: teamIds }) =>
      (!filters.role_id || roleId === filters.role_id) &&
      (!filters.teamId || teamIds.includes(filters.teamId)),
  );
  const shown = byRoleAndTeam.filter(
    ({ status }) => filters.status === 'all' || status === filters.status,
  );
  const chips = MEMBER_STATUS_FILTERS.map((item) => ({
    ...item,
    count: byRoleAndTeam.filter(({ status }) => item.value === 'all' || status === item.value)
      .length,
  }));

  const act = (member: TeamMember, action: MemberAction) => {
    const kind = DIALOG_OF[action];
    if (kind) setDialog({ kind, member });
    if (action === 'Message') {
      void openDirect({ user_id: member.id }).then(({ data: chat }) => {
        if (chat) router.push(`${ROUTES.TEAM_CHAT}?channel=${encodeURIComponent(chat.id)}`);
      });
    }
    if (action === 'Resend invite') {
      void resend(member.id).then(({ data }) => data && notify.success(SETTINGS_TEXT.RESENT));
    }
    if (action === 'Enable') {
      void enable(member.id).then(({ data }) => data && notify.success(SETTINGS_TEXT.ENABLED));
    }
  };
  const close = () => setDialog(undefined);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="flex shrink-0 flex-wrap items-center gap-2 px-3 pt-2">
        <Tabs
          label={SETTINGS_TEXT.STATUS_FILTER}
          items={chips}
          value={filters.status}
          variant="chips"
          onChange={(status) => setFilters({ ...filters, status })}
        />
        <FilterSelect
          label={SETTINGS_TEXT.ALL_ROLES}
          options={team.roles.map(({ id, name }) => ({ value: id, label: name }))}
          value={filters.role_id}
          onChange={(roleId) => setFilters({ ...filters, role_id: roleId })}
        />
        <FilterSelect
          label={SETTINGS_TEXT.ALL_TEAMS}
          options={team.teams.map(({ id, name }) => ({ value: id, label: name }))}
          value={filters.teamId}
          onChange={(teamId) => setFilters({ ...filters, teamId })}
        />
        <span className="ml-auto">
          <TableMenu list="users" />
        </span>
      </div>
      <div className="border-line flex min-h-0 flex-1 flex-col border-t">
        {shown.length > 0 ? (
          <MembersTable team={team} members={shown} onAction={act} />
        ) : (
          <p className="text-muted py-8 text-center text-xs">{SETTINGS_TEXT.NO_MATCH}</p>
        )}
      </div>
      {dialog?.kind === 'edit' && (
        <InviteUserDialog team={team} member={dialog.member} onClose={close} />
      )}
      {dialog?.kind === 'deactivate' && (
        <DeactivateDialog team={team} member={dialog.member} onClose={close} />
      )}
      {dialog?.kind === 'reassign' && (
        <ReassignLeadsDialog team={team} member={dialog.member} onClose={close} />
      )}
      {dialog?.kind === 'cancel' && <CancelInviteDialog member={dialog.member} onClose={close} />}
    </div>
  );
}
