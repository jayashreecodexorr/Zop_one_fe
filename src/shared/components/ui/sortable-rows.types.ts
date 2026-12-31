import type { ReactNode } from 'react';

export interface SortableRowsProps<T> {
  /** Read by a screen reader, for example "Shown in the list". */
  label: string;
  items: readonly T[];
  idOf: (item: T) => string;
  nameOf: (item: T) => string;
  /** Without it the rows cannot be dragged. */
  onReorder: ((items: T[]) => void) | undefined;
  /** The whole row drags, not only the grip; for rows without buttons. */
  isRowDraggable?: boolean;
  /** What stands after the grip. */
  children: (item: T, index: number) => ReactNode;
}

export interface SortableRowProps {
  id: string;
  name: string;
  isLocked: boolean;
  isRowDraggable: boolean;
  children: ReactNode;
}
