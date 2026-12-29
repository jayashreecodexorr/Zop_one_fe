import { cn } from '@/shared/utils/cn';
import { nameOf, timeLabel, timeRange, describe } from '../calendar-format.utils';
import {
  EVENT_TYPES,
  HOUR_PX,
  MINUTES_IN_HOUR,
  ONE_LINE_MINUTES,
  VEHICLE_MINUTES,
} from '../calendar.constants';
import type { EventBlockProps } from '../calendar-props.types';
import { TaskTick } from './task-tick';

/** An event on the hours of a day, as high as it is long. */
export function EventBlock({ placed, fromHour, onOpen }: EventBlockProps) {
  const { item: event, column, span, columns } = placed;
  const isTask = event.type === 'task';
  const isNarrow = span < columns;
  const minutes = event.end - event.start;
  const isOneLine = minutes <= ONE_LINE_MINUTES;
  const name = isNarrow && !isTask ? (nameOf(event).split(' ')[0] ?? '') : nameOf(event);
  const start = timeLabel(event.start);
  const config = EVENT_TYPES[event.type];

  return (
    <div
      data-event={event.type}
      className={cn(
        'rounded-event absolute flex gap-1 overflow-hidden text-caption ring-1 ring-white',
        isNarrow ? 'pl-1' : 'px-1.5',
        isOneLine ? 'items-center' : 'py-0.5',
        event.status === 'not_confirmed'
          ? `border border-l-3 border-dashed bg-white [border-left-style:solid] ${config.openBox}`
          : `border-l-3 ${config.box}`,
        event.isPast && 'opacity-55',
      )}
      style={{
        top: ((event.start - fromHour * MINUTES_IN_HOUR) / MINUTES_IN_HOUR) * HOUR_PX,
        height: (minutes / MINUTES_IN_HOUR) * HOUR_PX,
        left: `${(column / columns) * 100}%`,
        width: `calc(${(span / columns) * 100}% - ${isNarrow ? 2 : 6}px)`,
      }}
    >
      {isTask && <TaskTick event={event} />}
      <button
        type="button"
        aria-label={describe(event)}
        title={describe(event)}
        onClick={({ currentTarget }) => onOpen(event, currentTarget)}
        className={cn(
          'min-w-0 flex-1 overflow-hidden text-left',
          !isOneLine && 'flex flex-col self-stretch',
        )}
      >
        <span
          className={cn(
            'block',
            isNarrow ? 'overflow-hidden whitespace-nowrap' : 'truncate',
            event.isDone && 'line-through',
          )}
        >
          <span className="font-bold">{name}</span>
          {isOneLine && `, ${start}`}
        </span>
        {!isOneLine && (
          <span className={cn('block', !isNarrow && 'truncate')}>
            {isNarrow ? start : timeRange(event)}
          </span>
        )}
        {!isNarrow && minutes >= VEHICLE_MINUTES && event.vehicle && (
          <span className="block truncate">{event.vehicle}</span>
        )}
      </button>
    </div>
  );
}
