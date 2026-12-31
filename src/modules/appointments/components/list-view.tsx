import { CalendarX } from 'lucide-react';
import { ListTable } from '@/modules/views';
import { Badge } from '@/shared/components/ui/badge';
import type { TableCells } from '@/shared/components/ui/data-table.types';
import { EmptyState } from '@/shared/components/ui/empty-state';
import { formatDateTime } from '@/shared/utils/format-date';
import {
  APPOINTMENT_STATES,
  APPOINTMENT_TYPES,
  APPOINTMENTS_TEXT,
} from '../appointments.constants';
import type { Appointment, ListViewProps } from '../appointments.types';

const CELLS: TableCells<Appointment> = {
  customer: ({ customer }) => <span className="font-medium">{customer}</span>,
  starts_at: ({ starts_at: at }) => formatDateTime(at),
  type: ({ type }) => APPOINTMENT_TYPES[type].label,
  owner: ({ owner }) => owner?.name ?? APPOINTMENTS_TEXT.UNASSIGNED,
  state: ({ state }) => (
    <Badge tone={APPOINTMENT_STATES[state].tone}>{APPOINTMENT_STATES[state].label}</Badge>
  ),
};

/** The appointments of the week as rows, with the columns the user chose. */
export function ListView({ list, onOpen }: ListViewProps) {
  if (list?.items.length === 0)
    return <EmptyState icon={CalendarX} title={APPOINTMENTS_TEXT.NO_WEEK} />;

  return (
    <ListTable
      list="appointments"
      rows={list?.items}
      skeletonRows={10}
      idOf={({ id }) => id}
      cells={CELLS}
      onRowClick={onOpen}
    />
  );
}
