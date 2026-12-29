'use client';

import { UserPlus } from 'lucide-react';
import { useState } from 'react';
import { hasPermission, useGetMeQuery } from '@/modules/auth';
import { Button } from '@/shared/components/ui/button';
import { Page } from '@/shared/components/ui/page';
import { RowsSkeleton, TableSkeleton } from '@/shared/components/ui/skeletons';
import { Tabs } from '@/shared/components/ui/tabs';
import { ROUTES } from '@/shared/constants/routes.constants';
import { useAppRouter } from '@/shared/hooks/use-app-router';
import { useGetTeamQuery } from '../settings.api';
import { SETTINGS_TEXT, TEAM_HEADERS, TEAM_TABS } from '../settings.constants';
import type { TeamPageProps } from '../settings.types';
import { InviteUserDialog } from './invite-user-dialog';
import { MembersTab } from './members-tab';
import { RolesSection } from './roles-section';
import { TeamBox } from './team-box';
import { TeamsTab } from './teams-tab';

/** My team: Members, Teams and Roles and permissions, as tabs of one box. */
export function TeamPage({ tab }: TeamPageProps) {
  const { data: me } = useGetMeQuery();
  const { data: team } = useGetTeamQuery();
  const [isInviting, setIsInviting] = useState(false);
  const router = useAppRouter();
  const items = TEAM_TABS.filter(({ permission }) => me && hasPermission(me, permission));
  // A tab the user may not see falls back to the first one they may
  const active = items.find(({ value }) => value === tab) ?? items[0];

  if (!active) return <Page>{!me && <RowsSkeleton rows={8} hasAvatar />}</Page>;
  const counts = { members: team?.members.length, teams: team?.teams.length, roles: undefined };
  const tabs = (
    <Tabs
      label={SETTINGS_TEXT.TABS}
      items={items.map((item) => ({ ...item, count: counts[item.value] }))}
      value={active.value}
      variant="boxed"
      onChange={(value) =>
        router.push(value === 'members' ? ROUTES.TEAM : `${ROUTES.TEAM}?tab=${value}`)
      }
    />
  );
  if (active.value === 'roles') {
    return (
      <Page isFitted>
        <RolesSection tabs={tabs} />
      </Page>
    );
  }
  return (
    <Page isFitted>
      <TeamBox
        tabs={tabs}
        action={
          <Button size="sm" onClick={() => setIsInviting(true)} disabled={!team}>
            <UserPlus size={14} />
            {SETTINGS_TEXT.INVITE}
          </Button>
        }
      >
        {!team && <TableSkeleton headers={TEAM_HEADERS} hasAvatar isFlush />}
        {team && active.value === 'members' && <MembersTab team={team} />}
        {team && active.value === 'teams' && <TeamsTab team={team} />}
      </TeamBox>
      {isInviting && team && (
        <InviteUserDialog team={team} member={null} onClose={() => setIsInviting(false)} />
      )}
    </Page>
  );
}
