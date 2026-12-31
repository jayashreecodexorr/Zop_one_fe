import { useDraggable, useDroppable } from '@dnd-kit/core';
import { GripVertical, Lock } from 'lucide-react';
import { COMMON_TEXT } from '../../constants/text.constants';
import { cn } from '../../utils/cn';
import type { SortableRowProps } from './sortable-rows.types';

/** One row of SortableRows. The line above or below it shows where the dragged row will land. */
export function SortableRow({ id, name, isLocked, isRowDraggable, children }: SortableRowProps) {
  const {
    setNodeRef: setDragRef,
    attributes,
    listeners,
    transform,
    isDragging,
  } = useDraggable({
    id,
    disabled: isLocked,
  });
  const { setNodeRef: setDropRef, isOver, active, rect } = useDroppable({ id, disabled: isLocked });
  const isTarget = isOver && active !== null && active.id !== id;
  const from = active?.rect.current.initial?.top ?? 0;
  const isBelow = (rect.current?.top ?? 0) > from;

  return (
    <li
      {...(isRowDraggable && listeners)}
      ref={(node) => {
        setDragRef(node);
        setDropRef(node);
      }}
      style={transform ? { transform: `translateY(${transform.y}px)` } : undefined}
      className={cn(
        'border-line relative flex items-center gap-2 border-b bg-white px-2 last:border-b-0',
        isRowDraggable && 'select-none',
        isRowDraggable && !isLocked && 'cursor-grab active:cursor-grabbing',
        isDragging && 'z-10 rounded-md shadow-lg',
      )}
    >
      {isTarget && (
        <span
          className={cn(
            'bg-primary pointer-events-none absolute inset-x-0 h-0.5',
            isBelow ? '-bottom-px' : '-top-px',
          )}
        />
      )}
      {isLocked ? (
        <span className="text-muted flex size-7 shrink-0 items-center justify-center">
          <Lock size={13} />
        </span>
      ) : (
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`${COMMON_TEXT.MOVE} ${name}`}
          className="text-muted hover:text-ink flex size-7 shrink-0 cursor-grab touch-none items-center justify-center active:cursor-grabbing"
        >
          <GripVertical size={16} />
        </button>
      )}
      {children}
    </li>
  );
}
