'use client';

import { MapPin } from 'lucide-react';
import { PLATFORM_USER_STATUSES, useGetPlatformUsersQuery } from '@/modules/admin/platform-users';
import { useGetCitiesQuery } from '@/modules/admin/tenants';
import { Avatar } from '@/shared/components/ui/avatar';
import { Badge } from '@/shared/components/ui/badge';
import { ButtonLink } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { Page } from '@/shared/components/ui/page';
import { Bone, LoadingArea, RowsSkeleton } from '@/shared/components/ui/skeletons';
import { ROUTES } from '@/shared/constants/routes.constants';
import { formatShort } from '@/shared/utils/format-date';
import { PLATFORM_SETTINGS_TEXT } from '../platform-settings.constants';

const USERS_SHOWN = 50;

/** Who runs the platform and the cities locations can be in. */
export function PlatformSettingsPage() {
  const { data: users } = useGetPlatformUsersQuery({ page: 1, limit: USERS_SHOWN });
  const { data: cities } = useGetCitiesQuery();

  return (
    <Page>
      <div className="grid gap-2 lg:grid-cols-[3fr_2fr]">
        <Card
          title={PLATFORM_SETTINGS_TEXT.USERS}
          action={
            <ButtonLink href={ROUTES.PLATFORM_USERS} size="sm" variant="outline">
              {PLATFORM_SETTINGS_TEXT.MANAGE}
            </ButtonLink>
          }
        >
          {users ? (
            <ul className="divide-line divide-y">
              {users.items.map(({ id, name, email, status, last_login_at: lastLoginAt }) => (
                <li key={id} className="flex items-center gap-2.5 py-2">
                  <Avatar name={name} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{name}</span>
                    <span className="text-muted block truncate text-xs">{email}</span>
                  </span>
                  <span className="text-muted hidden text-xs sm:block">
                    {lastLoginAt ? formatShort(lastLoginAt) : PLATFORM_SETTINGS_TEXT.NEVER}
                  </span>
                  <Badge tone={PLATFORM_USER_STATUSES[status].tone}>
                    {PLATFORM_USER_STATUSES[status].label}
                  </Badge>
                </li>
              ))}
            </ul>
          ) : (
            <RowsSkeleton rows={6} hasAvatar />
          )}
        </Card>
        <Card title={`${PLATFORM_SETTINGS_TEXT.CITIES}${cities ? ` (${cities.length})` : ''}`}>
          <p className="text-muted mb-2 text-xs">{PLATFORM_SETTINGS_TEXT.CITIES_HINT}</p>
          {cities ? (
            <ul className="flex flex-wrap gap-1.5">
              {cities.map(({ id, name }) => (
                <li
                  key={id}
                  className="border-line flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs"
                >
                  <MapPin size={12} className="text-muted" />
                  {name}
                </li>
              ))}
            </ul>
          ) : (
            <LoadingArea className="flex flex-wrap gap-1.5">
              {Array.from({ length: 12 }, (_, index) => (
                <Bone key={index} className="h-6 w-20 rounded-full!" />
              ))}
            </LoadingArea>
          )}
        </Card>
      </div>
    </Page>
  );
}
