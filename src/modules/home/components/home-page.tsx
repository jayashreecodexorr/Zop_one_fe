'use client';

import { hasPermission, useGetMeQuery } from '@/modules/auth';
import { Page } from '@/shared/components/ui/page';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { SalesHome } from './sales-home';
import { TeamHome } from './team-home';

/** One page: users who may see the team's numbers get the team view, the others their own. */
export function HomePage() {
  const { data: me } = useGetMeQuery();

  if (!me) {
    return (
      <Page>
        <Skeleton className="h-12 w-80" />
        <Skeleton className="h-28" />
      </Page>
    );
  }
  const firstName = me.name.split(' ')[0] ?? me.name;
  return hasPermission(me, 'reports.team') ? (
    <TeamHome firstName={firstName} />
  ) : (
    <SalesHome firstName={firstName} />
  );
}
