import { cn } from '@/shared/utils/cn';
import { describe, nameOf, timeLabel } from '../calendar-format.utils';
import { EVENT_TYPES } from '../calendar.constants';
import type { EventChipProps } from '../calendar-props.types';
import { TaskTick } from './task-tick';

/** An event as one line: in a month cell, in the "All day" row and in the "+N more" list. */
export function EventChip({ event, onOpen }: EventChipProps) {
  const config = EVENT_TYPES[event.type];

  return (
    <div
      data-event={event.type}
      className={cn(
        'rounded-event flex h-4.5 w-full shrink-0 items-center gap-1 overflow-hidden px-1.5 text-caption',
        event.status === 'not_confirmed'
          ? `border border-l-3 border-dashed bg-white [border-left-style:solid] ${config.openBox}`
          : `border-l-3 ${config.box}`,
        event.isPast && 'opacity-55',
      )}
    >
      {event.type === 'task' && <TaskTick event={event} />}
      <button
        type="button"
        aria-label={describe(event)}
        title={describe(event)}
        onClick={({ currentTarget }) => onOpen(event, currentTarget)}
        className={cn('min-w-0 flex-1 truncate text-left', event.isDone && 'line-through')}
      >
        {!event.allDay && `${timeLabel(event.start)} `}
        <span className="font-bold">{nameOf(event)}</span>
      </button>
    </div>
  );
}
