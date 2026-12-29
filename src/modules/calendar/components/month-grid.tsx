import { cn } from '@/shared/utils/cn';
import { todayKey } from '@/shared/utils/format-date';
import { CALENDAR_TEXT, MONTH_CELL_EVENTS } from '../calendar.constants';
import type { MonthGridProps } from '../calendar.types';
import { isSameMonth, monthDays, weekdayOf } from '../calendar.utils';
import { EventChip } from './event-chip';

/** Six weeks of the month; each day lists its first entries and "+N more". */
export function MonthGrid({ day, events, onOpen, onPickDay }: MonthGridProps) {
  const today = todayKey();
  const cells = monthDays(day);

  return (
    <div className="grid min-h-0 flex-1 grid-cols-7 grid-rows-[auto_repeat(6,minmax(0,1fr))]">
      {cells.slice(0, 7).map((cell) => (
        <span key={cell} className="text-muted py-1.5 text-center text-caption font-medium">
          {weekdayOf(cell)}
        </span>
      ))}
      {cells.map((cell) => {
        const ofDay = events.filter(({ starts_at: startsAt }) => startsAt.startsWith(cell));
        const more = ofDay.length - MONTH_CELL_EVENTS;
        return (
          <div
            key={cell}
            className="border-line flex min-h-24 flex-col gap-0.5 overflow-hidden border-t border-l p-1"
          >
            <button
              type="button"
              onClick={() => onPickDay(cell)}
              className={cn(
                'mx-auto flex size-6 items-center justify-center rounded-full text-xs',
                cell === today ? 'bg-primary font-semibold text-white' : 'hover:bg-slate-100',
                !isSameMonth(cell, day) && cell !== today && 'text-muted',
              )}
            >
              {Number(cell.slice(8))}
            </button>
            {ofDay.slice(0, MONTH_CELL_EVENTS).map((event) => (
              <EventChip key={event.id} event={event} onOpen={onOpen} />
            ))}
            {more > 0 && (
              <button
                type="button"
                onClick={() => onPickDay(cell)}
                className="rounded px-1.5 text-left text-xs font-medium hover:bg-slate-100"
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
