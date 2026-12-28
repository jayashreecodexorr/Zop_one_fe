import { ChevronDown, ChevronsUpDown, ChevronUp } from 'lucide-react';
import { cn } from '../../utils/cn';
import type { SortIconProps, TableProps } from './ui.types';

const SORT_ICONS = { ascending: ChevronUp, descending: ChevronDown, none: ChevronsUpDown } as const;

function SortIcon({ direction }: SortIconProps) {
  const Icon = SORT_ICONS[direction];
  return <Icon size={12} className={direction === 'none' ? 'text-muted' : 'text-primary'} />;
}

/** The headers stay visible while the rows scroll. The first cell of each row has `pl-3`. `sort` is a key, or "-key" for descending. */
export function Table<K extends string>({
  headers,
  leadingHeader,
  sort,
  onSort,
  isFlush = false,
  children,
}: TableProps<K>) {
  const directionOf = (key: K) => {
    if (sort === key) return 'ascending';
    return sort === `-${key}` ? 'descending' : 'none';
  };

  return (
    <div
      className={cn(
        'min-h-0 overflow-auto bg-white',
        isFlush ? 'flex-1' : 'border-line rounded-card border',
      )}
    >
      <table className="w-full text-left text-xs whitespace-nowrap">
        <thead className="bg-page sticky top-0 z-10 shadow-[inset_0_-1px_0_var(--color-line)]">
          <tr>
            {leadingHeader && <th className="py-2 pr-1 pl-3">{leadingHeader}</th>}
            {headers.map(({ label, sortKey, className }, index) => (
              <th
                key={label}
                aria-sort={sortKey && directionOf(sortKey)}
                className={cn(
                  'px-1.5 py-2 font-semibold',
                  // Lines up with the first cell of the rows
                  index === 0 && !leadingHeader && 'pl-3',
                  className,
                )}
              >
                {sortKey ? (
                  <button
                    type="button"
                    onClick={() => onSort(sortKey)}
                    className="flex items-center gap-1"
                  >
                    {label}
                    <SortIcon direction={directionOf(sortKey)} />
                  </button>
                ) : (
                  label
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-line divide-y">{children}</tbody>
      </table>
    </div>
  );
}
