import { useEffect, useRef } from 'react';
import { cn } from '@/shared/utils/cn';
import { timeLabel, weekdayOf } from '../calendar-format.utils';
import { HOUR_PX, MINUTES_IN_HOUR } from '../calendar.constants';
import type { WeekGridProps } from '../calendar-props.types';
import { hoursOf } from '../calendar.utils';
import { AllDayRow } from './all-day-row';
import { DayColumn } from './day-column';

/** Hours above the time now that stay in view when the grid opens. */
const HOURS_BEFORE_NOW = 2;

/** Seven days, or one for the day view: names and dates on top, the hours down the side. */
export function WeekGrid({ days, nowMinutes, isLoading, onOpen, onMore }: WeekGridProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const openedAt = useRef(nowMinutes);
  const hours = hoursOf(days, nowMinutes);

  useEffect(() => {
    const hour = openedAt.current / MINUTES_IN_HOUR - hours.from - HOURS_BEFORE_NOW;
    scroller.current?.scrollTo({ top: Math.max(0, hour) * HOUR_PX });
  }, [hours.from]);

  return (
    <div ref={scroller} data-grid className="min-h-0 flex-1 overflow-auto">
      <div className={cn(days.length > 1 && 'min-w-200')}>
        <header className="border-line sticky top-0 z-20 border-b bg-white">
          <div className="flex">
            <div className="w-14 shrink-0" />
            {days.map(({ day, isToday }) => (
              <div key={day} className="flex min-w-0 flex-1 flex-col items-center gap-0.5 py-1.5">
                <span className="text-muted text-micro font-medium">{weekdayOf(day)}</span>
                <span
                  aria-current={isToday ? 'date' : undefined}
                  className={cn(
                    'flex size-10 items-center justify-center rounded-full text-2xl',
                    isToday && 'bg-primary text-white',
                  )}
                >
                  {Number(day.slice(8))}
                </span>
              </div>
            ))}
          </div>
          <AllDayRow days={days} onOpen={onOpen} onMore={onMore} />
        </header>
        <div className="flex pb-3">
          <div className="w-14 shrink-0">
            {Array.from({ length: hours.to - hours.from + 1 }, (_, index) => (
              <div
                key={index}
                className="relative"
                style={{ height: index < hours.to - hours.from ? HOUR_PX : 0 }}
              >
                <span
                  className={cn(
                    'text-muted absolute right-2 text-micro',
                    index === 0 ? 'top-0.5' : '-top-1.5',
                  )}
                >
                  {timeLabel((hours.from + index) * MINUTES_IN_HOUR)}
                </span>
              </div>
            ))}
          </div>
          {days.map((day) => (
            <DayColumn
              key={day.day}
              day={day}
              hours={hours}
              nowMinutes={nowMinutes}
              isLoading={isLoading}
              onOpen={onOpen}
              onMore={onMore}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
