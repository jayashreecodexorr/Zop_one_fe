import { ActionMenu } from '@/shared/components/ui/action-menu';
import { Avatar } from '@/shared/components/ui/avatar';
import { Badge } from '@/shared/components/ui/badge';
import { Table } from '@/shared/components/ui/table';
import { formatDateTime, formatDay } from '@/shared/utils/format-date';
import {
  PLATFORM_USER_ACTIONS,
  PLATFORM_USER_COLUMNS,
  PLATFORM_USER_STATUSES,
  PLATFORM_USERS_TEXT,
} from '../platform-users.constants';
import type { PlatformUserTableProps } from '../platform-users.types';

const CELL = 'px-1.5 py-2';

export function PlatformUserTable({ users, onAction }: PlatformUserTableProps) {
  return (
    <Table headers={PLATFORM_USER_COLUMNS} sort={undefined} onSort={() => undefined}>
      {users.map((user) => {
        const { label, tone } = PLATFORM_USER_STATUSES[user.status];
        return (
          <tr key={user.id} className="hover:bg-slate-50">
            <td className={`${CELL} pl-3`}>
              <span className="flex items-center gap-2 font-semibold">
                <Avatar name={user.name} size="sm" />
                {user.name}
              </span>
            </td>
            <td className={CELL}>{user.email}</td>
            <td className={CELL}>
              <Badge tone={tone}>{label}</Badge>
            </td>
            <td className={`${CELL} text-muted`}>
              {user.last_login_at ? formatDateTime(user.last_login_at) : PLATFORM_USERS_TEXT.NEVER}
            </td>
            <td className={`${CELL} text-muted`}>{formatDay(user.created_at)}</td>
            <td className={`${CELL} pr-3`}>
              <span className="flex justify-end">
                <ActionMenu
                  label={`${PLATFORM_USERS_TEXT.ACTIONS} ${user.name}`}
                  actions={PLATFORM_USER_ACTIONS[user.status]}
                  onSelect={(action) => onAction(user, action)}
                />
              </span>
            </td>
          </tr>
        );
      })}
    </Table>
  );
}
