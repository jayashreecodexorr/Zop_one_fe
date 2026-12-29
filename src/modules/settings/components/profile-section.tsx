'use client';

import { Card } from '@/shared/components/ui/card';
import { FieldsSkeleton } from '@/shared/components/ui/skeletons';
import { useGetDealershipProfileQuery } from '../settings.api';
import { PROFILE_FIELDS, SETTINGS_TEXT } from '../settings.constants';

export function ProfileSection() {
  const { data } = useGetDealershipProfileQuery();
  return (
    <Card title={SETTINGS_TEXT.PROFILE_TITLE}>
      <p className="text-muted mb-3 text-xs">{SETTINGS_TEXT.PROFILE_NOTE}</p>
      {data ? (
        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {PROFILE_FIELDS.map(({ key, label }) => (
            <div key={key}>
              <dt className="text-muted text-xs">{label}</dt>
              <dd className="font-medium">{data[key]}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <FieldsSkeleton rows={5} columns={2} />
      )}
    </Card>
  );
}
