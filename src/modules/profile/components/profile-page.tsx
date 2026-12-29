'use client';

import { useRouter } from 'next/navigation';
import { ChangePasswordForm, useGetMeQuery } from '@/modules/auth';
import { Card } from '@/shared/components/ui/card';
import { Page } from '@/shared/components/ui/page';
import { CardSkeleton, FieldsSkeleton } from '@/shared/components/ui/skeletons';
import { Tabs } from '@/shared/components/ui/tabs';
import { ROUTES } from '@/shared/constants/routes.constants';
import { PROFILE_TABS, PROFILE_TEXT } from '../profile.constants';
import type { ProfilePageProps } from '../profile.types';
import { ProfileDetails } from './profile-details';

/** The signed-in user's own page: details, and the password unless it is a read-only view. */
export function ProfilePage({ tab }: ProfilePageProps) {
  const router = useRouter();
  const { data: user } = useGetMeQuery();
  // A super admin viewing a dealership has no password of that dealership to change
  const tabs = user?.is_read_only
    ? PROFILE_TABS.filter(({ value }) => value === 'details')
    : PROFILE_TABS;
  const shown = tabs.some(({ value }) => value === tab) ? tab : 'details';

  return (
    <Page title={PROFILE_TEXT.TITLE} subtitle={PROFILE_TEXT.SUBTITLE}>
      <div className="flex max-w-3xl flex-col gap-2">
        <Tabs
          label={PROFILE_TEXT.TABS}
          items={tabs}
          value={shown}
          onChange={(next) =>
            router.replace(next === 'password' ? ROUTES.PROFILE_PASSWORD : ROUTES.PROFILE)
          }
        />
        {!user && (
          <CardSkeleton>
            <FieldsSkeleton rows={3} columns={2} />
          </CardSkeleton>
        )}
        {user && shown === 'details' && <ProfileDetails user={user} />}
        {user && shown === 'password' && (
          <Card title={PROFILE_TEXT.PASSWORD}>
            <p className="text-muted mb-4 text-xs">{PROFILE_TEXT.PASSWORD_NOTE}</p>
            <div className="max-w-md">
              <ChangePasswordForm />
            </div>
          </Card>
        )}
      </div>
    </Page>
  );
}
