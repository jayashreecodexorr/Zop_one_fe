import { useCallback, useState } from 'react';
import { Table } from '@/shared/components/ui/table';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { LEAD_COLUMNS, LEADS_TEXT } from '../../leads.constants';
import { sortToggled } from '../../leads.slice';
import type { LeadTableProps } from './lead-list.types';
import { LeadRow } from './lead-row';

export function LeadTable({ leads }: LeadTableProps) {
  const dispatch = useAppDispatch();
  const sort = useAppSelector((state) => state.leads.sort);
  const [selectedIds, setSelectedIds] = useState<readonly string[]>([]);
  const isAllSelected = leads.every(({ id }) => selectedIds.includes(id));

  const toggle = useCallback((id: string) => {
    setSelectedIds((ids) => (ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]));
  }, []);

  return (
    <Table
      headers={LEAD_COLUMNS}
      sort={sort}
      onSort={(key) => dispatch(sortToggled(key))}
      isFlush
      leadingHeader={
        <input
          type="checkbox"
          aria-label={LEADS_TEXT.SELECT_ALL}
          checked={isAllSelected}
          onChange={() => setSelectedIds(isAllSelected ? [] : leads.map(({ id }) => id))}
          className="accent-primary block size-3.5"
        />
      }
    >
      {leads.map((lead) => (
        <LeadRow
          key={lead.id}
          lead={lead}
          isSelected={selectedIds.includes(lead.id)}
          onToggle={toggle}
        />
      ))}
    </Table>
  );
}
