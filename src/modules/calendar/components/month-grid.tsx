import { Bone } from '@/shared/components/ui/skeletons';
import { cn } from '@/shared/utils/cn';
import { weekdayOf } from '../calendar-format.utils';
import { CALENDAR_TEXT, DAYS_IN_WEEK, MONTH_CELL_EVENTS } from '../calendar.constants';
import type { MonthGridProps } from '../calendar-props.types';
import { isSameMonth } from '../calendar.utils';
import { EventChip } from './event-chip';

/** Six weeks of the month; each day lists its first events and "+N more". */
export function MonthGrid({
  days,
  day: shown,
  isLoading,
  onDayPick,
  onOpen,
  onMore,
}: MonthGridProps) {
  return (
    <div className="grid min-h-0 flex-1 grid-cols-7 grid-rows-[auto_repeat(6,minmax(6.25rem,1fr))] overflow-auto">
      {days.slice(0, DAYS_IN_WEEK).map(({ day }) => (
        <span key={day} className="text-muted py-1.5 text-center text-micro font-medium">
          {weekdayOf(day)}
        </span>
      ))}
      {days.map(({ day, isToday, isClosed, holiday, allDay, timed }) => {
        const events = [...allDay, ...timed];
        const more = events.length - MONTH_CELL_EVENTS;
        return (
          <div
            key={day}
            data-day={day}
            className={cn(
              'border-line flex min-w-0 flex-col gap-0.5 overflow-hidden border-t border-l p-1',
              isClosed && 'bg-closed',
            )}
          >
            <div className="flex min-w-0 items-center gap-1">
              <button
                type="button"
                onClick={() => onDayPick(day)}
                className={cn(
                  'flex size-5.5 shrink-0 items-center justify-center rounded-full text-xs',
                  isToday ? 'bg-primary font-semibold text-white' : 'hover:bg-slate-200',
                  !isSameMonth(day, shown) && !isToday && 'text-slate-400',
                )}
              >
                {Number(day.slice(8))}
              </button>
              {holiday && (
                <span title={holiday} className="text-muted truncate text-micro">
                  {holiday}
                </span>
              )}
            </div>
            {isLoading && (
              <>
                <Bone className="mt-1 h-3.5 w-4/5" />
                <Bone className="mt-1 h-3.5 w-3/5" />
              </>
            )}
            {events.slice(0, MONTH_CELL_EVENTS).map((event) => (
              <EventChip key={event.id} event={event} onOpen={onOpen} />
            ))}
            {more > 0 && (
              <button
                type="button"
                onClick={({ currentTarget }) => onMore(day, events, currentTarget)}
                className="rounded-event px-1.5 text-left text-caption font-medium hover:bg-slate-200"
              >
                {CALENDAR_TEXT.MORE(more)}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
