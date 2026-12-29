import { RowsSkeleton } from '@/shared/components/ui/skeletons';
import { cn } from '@/shared/utils/cn';
import { describe, longDay, timeRange } from '../calendar-format.utils';
import { CALENDAR_TEXT, EVENT_TYPES } from '../calendar.constants';
import type { ScheduleListProps } from '../calendar-props.types';
import { TaskTick } from './task-tick';

/** The next two weeks as a list, by day; days with nothing on them are left out. */
export function ScheduleList({ days, isLoading, onOpen }: ScheduleListProps) {
  if (isLoading) return <RowsSkeleton rows={8} />;
  return (
    <ul className="divide-line min-h-0 flex-1 divide-y overflow-y-auto">
      {days
        .filter(({ holiday, allDay, timed }) => holiday ?? allDay.length + timed.length > 0)
        .map(({ day, isToday, holiday, allDay, timed }) => (
          <li key={day} data-day={day} className="flex flex-col gap-2 p-3 sm:flex-row">
            <h3
              className={cn(
                'w-52 shrink-0 py-1 text-compact',
                isToday ? 'font-bold' : 'font-medium',
              )}
            >
              {longDay(day)}
              {isToday && ` · ${CALENDAR_TEXT.TODAY}`}
            </h3>
            <ul className="min-w-0 flex-1">
              {holiday && (
                <li className="text-muted px-2 py-1 text-compact">
                  {holiday} · {CALENDAR_TEXT.CLOSED}
                </li>
              )}
              {[...allDay, ...timed].map((event) => (
                <li
                  key={event.id}
                  data-event={event.type}
                  className={cn(
                    'flex items-center gap-2 rounded-md px-2 py-1 text-compact hover:bg-slate-50',
                    event.isPast && 'opacity-55',
                  )}
                >
                  <span className="flex w-4 shrink-0 justify-center">
                    {event.type === 'task' ? (
                      <TaskTick event={event} />
                    ) : (
                      <span
                        className={cn(
                          'size-2.5 rounded-full',
                          event.status === 'not_confirmed'
                            ? `border border-dashed ${EVENT_TYPES[event.type].openBox}`
                            : EVENT_TYPES[event.type].square,
                        )}
                      />
                    )}
                  </span>
                  <button
                    type="button"
                    aria-label={describe(event)}
                    onClick={({ currentTarget }) => onOpen(event, currentTarget)}
                    className="flex min-w-0 flex-1 gap-3 text-left"
                  >
                    <span className="text-muted w-36 shrink-0">
                      {event.allDay ? CALENDAR_TEXT.ALL_DAY : timeRange(event)}
                    </span>
                    <span className={cn('truncate font-medium', event.isDone && 'line-through')}>
                      {event.title}
                    </span>
                    <span className="text-muted hidden truncate md:block">{event.vehicle}</span>
                  </button>
                </li>
              ))}
            </ul>
          </li>
        ))}
    </ul>
  );
}
