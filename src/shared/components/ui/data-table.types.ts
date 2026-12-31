import type { ReactNode } from 'react';
import type { TableColumn } from '../../types/table-column.types';

/** The cells a module draws itself, by the key of the column. */
export type TableCells<T> = Readonly<Partial<Record<string, (row: T) => ReactNode>>>;

/** Checkboxes before the first column. */
export interface TableSelection<T> {
  ids: readonly string[];
  onChange: (ids: string[]) => void;
  allLabel: string;
  labelOf: (row: T) => string;
}

/** What stands at the end of every row and is not a column to choose, such as the actions. */
export interface TableRowEnd<T> {
  label: string;
  cell: (row: T) => ReactNode;
}

export interface DataTableProps<T, K extends string> {
  columns: readonly TableColumn[];
  rows: readonly T[];
  idOf: (row: T) => string;
  /** A column without a cell shows the field of the row with its key, by the type of the column. */
  cells?: TableCells<T>;
  /** The sort key the API takes for a sortable column. */
  sortKeys?: Readonly<Partial<Record<string, K>>>;
  sort?: K | `-${K}` | undefined;
  onSort?: (key: K) => void;
  onRowClick?: (row: T) => void;
  selection?: TableSelection<T>;
  rowEnd?: TableRowEnd<T>;
  /** Rows in grey text, for example a deactivated user. */
  isMuted?: (row: T) => boolean;
  /** Inside a card, as `isFlush` of Table. */
  isFlush?: boolean;
}

export interface ValueCellProps {
  type: TableColumn['type'];
  value: unknown;
}

export interface DateCellProps {
  at: string | undefined;
}
