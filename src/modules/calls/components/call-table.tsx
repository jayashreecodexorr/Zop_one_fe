import { PhoneIncoming, PhoneMissed, PhoneOutgoing } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { EmptyState } from '@/shared/components/ui/empty-state';
import { TableSkeleton } from '@/shared/components/ui/skeletons';
import { Table } from '@/shared/components/ui/table';
import { leadPath } from '@/shared/constants/routes.constants';
import { formatShort } from '@/shared/utils/format-date';
import { CALL_HEADERS, CALL_STATUSES, CALLS_TEXT } from '../calls.constants';
import type { CallTableProps } from '../calls.types';
import { formatClock } from '../calls.utils';

const CELL = 'px-1.5 py-2';

export function CallTable({ items, onCallBack }: CallTableProps) {
  if (!items) return <TableSkeleton headers={CALL_HEADERS} />;
  if (items.length === 0) return <EmptyState icon={PhoneIncoming} title={CALLS_TEXT.EMPTY} />;

  return (
    <Table headers={CALL_HEADERS} sort={undefined} onSort={() => undefined}>
      {items.map((call) => {
        const status = CALL_STATUSES[call.status];
        const Icon =
          call.status === 'missed'
            ? PhoneMissed
            : call.direction === 'inbound'
              ? PhoneIncoming
              : PhoneOutgoing;
        return (
          <tr key={call.id} className="hover:bg-slate-50">
            <td className={`${CELL} pl-3 font-medium`}>
              {call.lead_id ? (
                <Link href={leadPath(call.lead_id)} className="hover:underline">
                  {call.customer}
                </Link>
              ) : (
                (call.customer ?? call.number)
              )}
            </td>
            <td className={CELL}>
              <span className="flex items-center gap-1.5">
                <Icon
                  size={14}
                  className={call.status === 'missed' ? 'text-danger' : 'text-primary'}
                />
                {call.direction === 'inbound' ? CALLS_TEXT.INBOUND : CALLS_TEXT.OUTBOUND}
              </span>
            </td>
            <td className={CELL}>
              {call.status === 'missed' ? '—' : formatClock(call.duration_seconds)}
            </td>
            <td className={CELL}>
              {call.outcome ?? <Badge tone={status.tone}>{status.label}</Badge>}
            </td>
            <td className={CELL}>{call.agent.name.split(' ')[0]}</td>
            <td className={CELL}>{formatShort(call.started_at)}</td>
            <td className={CELL}>
              {call.status === 'missed' && (
                <Button size="sm" variant="outline" onClick={() => onCallBack(call)}>
                  {CALLS_TEXT.CALL_BACK}
                </Button>
              )}
            </td>
          </tr>
        );
      })}
    </Table>
  );
}
