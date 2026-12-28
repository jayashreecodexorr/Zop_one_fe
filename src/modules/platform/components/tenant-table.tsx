import Link from 'next/link';
import { memo } from 'react';
import { ActionMenu } from '@/shared/components/ui/action-menu';
import { Avatar } from '@/shared/components/ui/avatar';
import { Badge } from '@/shared/components/ui/badge';
import { Table } from '@/shared/components/ui/table';
import { tenantPath } from '@/shared/constants/routes.constants';
import { formatDay } from '@/shared/utils/format-date';
import {
  ACTIONS_OF,
  PLATFORM_TEXT,
  TENANT_COLUMNS,
  TENANT_STATUSES,
  DMS_STATUSES,
} from '../platform.constants';
import type { TenantRowProps, TenantTableProps } from '../platform.types';

const CELL = 'px-1.5 py-1.5';

const TenantRow = memo(function TenantRow({ tenant, onAction }: TenantRowProps) {
  const {
    id,
    name,
    logo_url: logoUrl,
    status,
    owner,
    location,
    users_count: usersCount,
    created_at: createdAt,
  } = tenant;
  const { label, tone } = TENANT_STATUSES[status];
  const zop = DMS_STATUSES[tenant.dms_status];

  return (
    <tr className="hover:bg-slate-50">
      <td className={`${CELL} pl-3`}>
        <Link
          href={tenantPath(id)}
          className="hover:text-primary flex items-center gap-2 font-semibold"
        >
          <Avatar name={name} src={logoUrl} size="sm" />
          {name}
        </Link>
      </td>
      <td className={CELL}>
        <span className="block">{owner.name}</span>
        <span className="text-muted">{owner.email}</span>
      </td>
      <td className={CELL}>
        <span className="block">{location.name}</span>
        <span className="text-muted">{location.city}</span>
      </td>
      <td className={`${CELL} text-center`}>{usersCount}</td>
      <td className={CELL}>
        <Badge tone={zop.tone}>{zop.label}</Badge>
      </td>
      <td className={CELL}>
        <Badge tone={tone}>{label}</Badge>
      </td>
      <td className={`${CELL} text-muted`}>{formatDay(createdAt)}</td>
      <td className={`${CELL} pr-3`}>
        <span className="flex justify-end">
          <ActionMenu
            label={`${PLATFORM_TEXT.ACTIONS} ${name}`}
            actions={ACTIONS_OF[status]}
            onSelect={(action) => onAction(tenant, action)}
          />
        </span>
      </td>
    </tr>
  );
});

export function TenantTable({ tenants, onAction }: TenantTableProps) {
  return (
    <Table headers={TENANT_COLUMNS} sort={undefined} onSort={() => undefined}>
      {tenants.map((tenant) => (
        <TenantRow key={tenant.id} tenant={tenant} onAction={onAction} />
      ))}
    </Table>
  );
}
