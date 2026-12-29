import { CalendarX } from 'lucide-react';
import { Badge } from '@/shared/components/ui/badge';
import { EmptyState } from '@/shared/components/ui/empty-state';
import { TableSkeleton } from '@/shared/components/ui/skeletons';
import { Table } from '@/shared/components/ui/table';
import { formatDateTime } from '@/shared/utils/format-date';
import {
  APPOINTMENT_STATES,
  APPOINTMENT_TYPES,
  APPOINTMENTS_TEXT,
  LIST_HEADERS,
} from '../appointments.constants';
import type { ListViewProps } from '../appointments.types';

const CELL = 'px-1.5 py-2';

/** The appointments of the week as rows. */
export function ListView({ list, onOpen }: ListViewProps) {
  if (!list) return <TableSkeleton headers={LIST_HEADERS} />;
  if (list.items.length === 0)
    return <EmptyState icon={CalendarX} title={APPOINTMENTS_TEXT.NO_WEEK} />;

  return (
    <Table headers={LIST_HEADERS} sort={undefined} onSort={() => undefined}>
      {list.items.map((item) => {
        const state = APPOINTMENT_STATES[item.state];
        return (
          <tr
            key={item.id}
            onClick={() => onOpen(item)}
            className="cursor-pointer hover:bg-slate-50"
          >
            <td className={`${CELL} pl-3`}>{formatDateTime(item.starts_at)}</td>
            <td className={`${CELL} font-medium`}>{item.customer}</td>
            <td className={CELL}>{APPOINTMENT_TYPES[item.type].label}</td>
            <td className={CELL}>{item.vehicle}</td>
            <td className={CELL}>{item.owner?.name ?? APPOINTMENTS_TEXT.UNASSIGNED}</td>
            <td className={CELL}>
              <Badge tone={state.tone}>{state.label}</Badge>
            </td>
          </tr>
        );
      })}
    </Table>
  );
}
