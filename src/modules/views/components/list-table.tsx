import { DataTable } from '@/shared/components/ui/data-table';
import { ErrorState } from '@/shared/components/ui/empty-state';
import { RowsSkeleton, TableSkeleton } from '@/shared/components/ui/skeletons';
import { useCustomCells } from '../use-custom-cells';
import { useGetColumnsQuery } from '../views.api';
import type { ListTableProps } from '../views.types';
import { shownColumnsOf } from '../views.utils';

/** The table of a list with the columns the user chose, and its loading state. */
export function ListTable<T, K extends string = never>({
  list,
  rows,
  skeletonRows = 12,
  isFlush = false,
  ...table
}: ListTableProps<T, K>) {
  const { data, error, refetch } = useGetColumnsQuery(list);
  const columns = data ? shownColumnsOf(data) : [];
  const customCells = useCustomCells(list, columns, table.idOf);

  if (!data) {
    return error ? (
      <ErrorState message={error.message} onRetry={() => void refetch()} />
    ) : (
      <RowsSkeleton rows={skeletonRows} />
    );
  }
  if (!rows) {
    return (
      <TableSkeleton
        headers={table.rowEnd ? [...columns, { label: table.rowEnd.label }] : columns}
        rows={skeletonRows}
        hasCheckbox={table.selection !== undefined}
        isFlush={isFlush}
      />
    );
  }
  return (
    <DataTable
      columns={columns}
      rows={rows}
      isFlush={isFlush}
      {...table}
      cells={{ ...table.cells, ...customCells }}
    />
  );
}
