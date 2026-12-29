import { Avatar } from '@/shared/components/ui/avatar';
import { Card } from '@/shared/components/ui/card';
import { PROFILE_TEXT } from '../profile.constants';
import type { ProfileDetailsProps, ProfileField } from '../profile.types';

/** What the account is: shown only, the administrator changes it. */
export function ProfileDetails({ user }: ProfileDetailsProps) {
  const fields: ProfileField[] = [
    { label: PROFILE_TEXT.NAME, value: user.name },
    { label: PROFILE_TEXT.EMAIL, value: user.email },
    { label: PROFILE_TEXT.ROLE, value: user.role_name },
    // A super admin belongs to no dealership
    ...(user.tenant ? [{ label: PROFILE_TEXT.DEALERSHIP, value: user.tenant.name }] : []),
    {
      label: PROFILE_TEXT.ACCESS,
      value: user.is_read_only ? PROFILE_TEXT.READ_ONLY : PROFILE_TEXT.FULL_ACCESS,
    },
  ];

  return (
    <Card title={PROFILE_TEXT.DETAILS}>
      <div className="mb-4 flex items-center gap-3">
        <Avatar name={user.name} size="lg" isSolid />
        <div className="min-w-0">
          <p className="truncate text-base font-semibold">{user.name}</p>
          <p className="text-muted truncate text-xs">{user.role_name}</p>
        </div>
      </div>
      <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {fields.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-muted text-xs">{label}</dt>
            <dd className="truncate font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-muted mt-4 text-xs">{PROFILE_TEXT.DETAILS_NOTE}</p>
    </Card>
  );
}
