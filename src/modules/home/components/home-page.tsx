'use client';

import { hasPermission, useGetMeQuery } from '@/modules/auth';
import { Page } from '@/shared/components/ui/page';
import { Bone, LoadingArea, TileSkeleton } from '@/shared/components/ui/skeletons';
import { SalesHome } from './sales-home';
import { TeamHome } from './team-home';

/** One page: users who may see the team's numbers get the team view, the others their own. */
export function HomePage() {
  const { data: me } = useGetMeQuery();

  if (!me) {
    return (
      <Page>
        <LoadingArea className="flex flex-col gap-2">
          <Bone className="my-2 h-7 w-72" />
          <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
            {Array.from({ length: 6 }, (_, index) => (
              <TileSkeleton key={index} className="h-28" />
            ))}
          </div>
        </LoadingArea>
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
