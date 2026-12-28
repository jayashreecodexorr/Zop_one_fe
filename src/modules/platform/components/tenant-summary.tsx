import { Mail, MapPin, Phone, UserRound } from 'lucide-react';
import { Avatar } from '@/shared/components/ui/avatar';
import { Badge } from '@/shared/components/ui/badge';
import { Card } from '@/shared/components/ui/card';
import { formatDay } from '@/shared/utils/format-date';
import { TENANT_STATUSES, PLATFORM_TEXT } from '../platform.constants';
import type { TenantSummaryProps } from '../platform.types';

/** Name, status, owner and location of a dealership. */
export function TenantSummary({ tenant }: TenantSummaryProps) {
  const { name, logo_url: logoUrl, status, owner, location, created_at: createdAt } = tenant;
  const { label, tone } = TENANT_STATUSES[status];
  const contacts = [
    { icon: UserRound, label: PLATFORM_TEXT.OWNER, value: owner.name },
    { icon: Mail, label: PLATFORM_TEXT.OWNER_EMAIL, value: owner.email },
    { icon: Phone, label: PLATFORM_TEXT.OWNER_PHONE, value: owner.phone },
    { icon: MapPin, label: PLATFORM_TEXT.LOCATION, value: `${location.name}, ${location.city}` },
  ];

  return (
    <Card className="flex flex-wrap items-center gap-x-8 gap-y-4">
      <div className="flex items-center gap-3">
        <Avatar name={name} src={logoUrl} size="lg" />
        <div>
          <h2 className="text-heading flex items-center gap-2 font-bold">
            {name}
            <Badge tone={tone}>{label}</Badge>
          </h2>
          <p className="text-muted text-xs">
            {PLATFORM_TEXT.CREATED_ON} {formatDay(createdAt)}
          </p>
        </div>
      </div>
      {contacts.map(({ icon: Icon, label: title, value }) => (
        <p key={title} className="flex items-center gap-2">
          <Icon size={16} className="text-muted" aria-label={title} />
          {value}
        </p>
      ))}
    </Card>
  );
}
