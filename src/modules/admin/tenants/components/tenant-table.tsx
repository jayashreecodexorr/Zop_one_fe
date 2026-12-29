import { memo } from 'react';
import { Avatar } from '@/shared/components/ui/avatar';
import { Badge } from '@/shared/components/ui/badge';
import { Table } from '@/shared/components/ui/table';
import { formatDay } from '@/shared/utils/format-date';
import { TENANT_COLUMNS, TENANT_STATUSES } from '../tenants.constants';
import type { TenantRowProps, TenantTableProps } from '../tenants.types';
import { TenantRowActions } from './tenant-row-actions';

const CELL = 'px-1.5 py-1.5';

/** A click anywhere on the row opens the CRM of the dealership; the name does it for the keyboard. */
const TenantRow = memo(function TenantRow({ tenant, isOpening, onAction }: TenantRowProps) {
  const {
    name,
    logo_url: logoUrl,
    status,
    owner,
    location,
    users_count: usersCount,
    created_at: createdAt,
  } = tenant;
  const { label, tone } = TENANT_STATUSES[status];

  return (
    <tr
      className="cursor-pointer hover:bg-slate-50"
      onClick={() => onAction(tenant, 'View in CRM')}
    >
      <td className={`${CELL} pl-3`}>
        <button type="button" className="flex items-center gap-2 font-semibold hover:underline">
          <Avatar name={name} src={logoUrl} size="sm" />
          {name}
        </button>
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
        <Badge tone={tone}>{label}</Badge>
      </td>
      <td className={`${CELL} text-muted`}>{formatDay(createdAt)}</td>
      <td className={`${CELL} cursor-default pr-3`} onClick={(event) => event.stopPropagation()}>
        <TenantRowActions tenant={tenant} isOpening={isOpening} onAction={onAction} />
      </td>
    </tr>
  );
});

export function TenantTable({ tenants, isOpening, onAction }: TenantTableProps) {
  return (
    <Table headers={TENANT_COLUMNS} sort={undefined} onSort={() => undefined}>
      {tenants.map((tenant) => (
        <TenantRow key={tenant.id} tenant={tenant} isOpening={isOpening} onAction={onAction} />
      ))}
    </Table>
  );
}
