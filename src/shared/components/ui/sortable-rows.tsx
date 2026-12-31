import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { useId } from 'react';
import { moveItem } from '../../utils/move-item';
import { SortableRow } from './sortable-row';
import type { SortableRowsProps } from './sortable-rows.types';

/** Rows the user puts in order by the grip: with the mouse, a finger, or Space and the arrow keys. */
export function SortableRows<T>({
  label,
  items,
  idOf,
  nameOf,
  onReorder,
  isRowDraggable = false,
  children,
}: SortableRowsProps<T>) {
  const id = useId();
  const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor));

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    const from = items.findIndex((item) => idOf(item) === active.id);
    const to = items.findIndex((item) => idOf(item) === over?.id);
    if (from >= 0 && to >= 0 && from !== to) onReorder?.(moveItem(items, from, to));
  };

  return (
    <DndContext
      id={id}
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <ol aria-label={label} className="relative">
        {items.map((item, index) => (
          <SortableRow
            key={idOf(item)}
            id={idOf(item)}
            name={nameOf(item)}
            isLocked={!onReorder}
            isRowDraggable={isRowDraggable}
          >
            {children(item, index)}
          </SortableRow>
        ))}
      </ol>
    </DndContext>
  );
}
