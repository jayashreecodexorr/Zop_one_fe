import { cn } from '../../utils/cn';
import { dayOrDash, moneyOrDash, textOrDash } from '../../utils/display-value';
import { isRecord } from '../../utils/is-record';
import { Badge } from './badge';
import type { DataTableProps, ValueCellProps } from './data-table.types';
import { Table } from './table';

const CHECKBOX = 'accent-primary block size-3.5';

/** A plain value by the type of its column, for example a field the dealership added. */
function ValueCell({ type, value }: ValueCellProps) {
  if (type === 'money') return moneyOrDash(typeof value === 'number' ? value : null);
  const text = typeof value === 'string' || typeof value === 'number' ? String(value) : '';
  if (type === 'date') return dayOrDash(text);
  return type === 'badge' && text ? <Badge tone="neutral">{text}</Badge> : textOrDash(text);
}

const valueOf = (row: unknown, key: string): unknown => (isRecord(row) ? row[key] : undefined);

/** The one table of every list: the columns and their order come from the data. */
export function DataTable<T, K extends string = never>({
  columns,
  rows,
  idOf,
  cells = {},
  sortKeys = {},
  sort,
  onSort,
  onRowClick,
  selection,
  rowEnd,
  isMuted,
  isFlush = false,
}: DataTableProps<T, K>) {
  const ids = rows.map(idOf);
  const isAllSelected = ids.length > 0 && ids.every((id) => selection?.ids.includes(id));

  return (
    <Table<K>
      headers={[
        ...columns.map(({ key, label, sortable }) => {
          const sortKey = sortable ? sortKeys[key] : undefined;
          return { label, ...(sortKey && { sortKey }) };
        }),
        ...(rowEnd ? [{ label: rowEnd.label }] : []),
      ]}
      sort={sort}
      onSort={(key) => onSort?.(key)}
      isFlush={isFlush}
      leadingHeader={
        selection && (
          <input
            type="checkbox"
            aria-label={selection.allLabel}
            checked={isAllSelected}
            onChange={() => selection.onChange(isAllSelected ? [] : ids)}
            className={CHECKBOX}
          />
        )
      }
    >
      {rows.map((row) => {
        const id = idOf(row);
        const isSelected = selection?.ids.includes(id) ?? false;
        return (
          <tr
            key={id}
            onClick={() => onRowClick?.(row)}
            className={cn(
              onRowClick && 'cursor-pointer hover:bg-slate-50',
              isSelected && 'bg-tint/40',
              isMuted?.(row) && 'text-muted',
            )}
          >
            {selection && (
              <td className="py-2 pr-1 pl-3" onClick={(event) => event.stopPropagation()}>
                <input
                  type="checkbox"
                  aria-label={selection.labelOf(row)}
                  checked={isSelected}
                  onChange={() =>
                    selection.onChange(
                      isSelected
                        ? selection.ids.filter((item) => item !== id)
                        : [...selection.ids, id],
                    )
                  }
                  className={CHECKBOX}
                />
              </td>
            )}
            {columns.map(({ key, type }, index) => (
              <td key={key} className={cn('px-1.5 py-2', index === 0 && !selection && 'pl-3')}>
                {cells[key]?.(row) ?? <ValueCell type={type} value={valueOf(row, key)} />}
              </td>
            ))}
            {rowEnd && <td className="px-1.5 py-2">{rowEnd.cell(row)}</td>}
          </tr>
        );
      })}
    </Table>
  );
}
