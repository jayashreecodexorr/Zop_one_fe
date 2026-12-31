import { useState } from 'react';
import { ListTable } from '@/modules/views';
import { leadPath } from '@/shared/constants/routes.constants';
import { useAppRouter } from '@/shared/hooks/use-app-router';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useLeadOptions } from '../../hooks/use-lead-options';
import { LEAD_SORT_KEYS, LEADS_TEXT } from '../../leads.constants';
import { sortToggled } from '../../leads.slice';
import { leadCellsOf } from './lead-cells';
import type { LeadTableProps } from './lead-list.types';

/** The leads with the columns the user chose; a click on a row opens the lead. */
export function LeadTable({ leads }: LeadTableProps) {
  const router = useAppRouter();
  const dispatch = useAppDispatch();
  const sort = useAppSelector((state) => state.leads.sort);
  const { labelOf } = useLeadOptions();
  const [selectedIds, setSelectedIds] = useState<readonly string[]>([]);

  return (
    <ListTable
      list="leads"
      rows={leads}
      idOf={({ id }) => id}
      cells={leadCellsOf(labelOf)}
      sortKeys={LEAD_SORT_KEYS}
      sort={sort}
      onSort={(key) => dispatch(sortToggled(key))}
      onRowClick={({ id }) => router.push(leadPath(id))}
      selection={{
        ids: selectedIds,
        onChange: setSelectedIds,
        allLabel: LEADS_TEXT.SELECT_ALL,
        labelOf: ({ name }) => `${LEADS_TEXT.SELECT} ${name}`,
      }}
      isFlush
    />
  );
}
