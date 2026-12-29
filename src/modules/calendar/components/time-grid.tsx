import { useEffect, useRef, useState } from 'react';
import { cn } from '@/shared/utils/cn';
import { localDateTime, todayKey } from '@/shared/utils/format-date';
import { FIRST_HOUR_SHOWN, HOUR_PX, HOURS } from '../calendar.constants';
import type { TimeGridProps } from '../calendar.types';
import { hourLabel, weekdayOf } from '../calendar.utils';
import { DayColumn } from './day-column';

const MINUTE_MS = 60_000;
const GUTTER = 'w-16 shrink-0';

/** Day or week: the day names and dates on top, the hours down the side, a red line at the time now. */
export function TimeGrid({ days, events, onOpen, onPickDay }: TimeGridProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(() => localDateTime(new Date()));
  const today = todayKey();

  useEffect(() => {
    scroller.current?.scrollTo({ top: FIRST_HOUR_SHOWN * HOUR_PX });
    const timer = setInterval(() => setNow(localDateTime(new Date())), MINUTE_MS);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-line flex border-b pr-3">
        <div className={GUTTER} />
        {days.map((day) => (
          <div key={day} className="flex flex-1 flex-col items-center gap-1 py-2">
            <span
              className={cn(
                'text-caption font-medium',
                day === today ? 'text-primary' : 'text-muted',
              )}
            >
              {weekdayOf(day)}
            </span>
            <span
              className={cn(
                'flex size-11 items-center justify-center rounded-full text-2xl',
                day === today ? 'bg-primary text-white' : 'text-ink',
              )}
            >
              {Number(day.slice(8))}
            </span>
          </div>
        ))}
      </div>
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto">
        <div className="relative flex" style={{ height: HOURS.length * HOUR_PX }}>
          <div className={GUTTER}>
            {HOURS.map((hour) => (
              <div key={hour} className="relative" style={{ height: HOUR_PX }}>
                {hour > 0 && (
                  <span className="text-muted absolute -top-2 right-2 text-micro">
                    {hourLabel(hour)}
                  </span>
                )}
              </div>
            ))}
          </div>
          {days.map((day) => (
            <DayColumn
              key={day}
              day={day}
              events={events.filter(({ starts_at: startsAt }) => startsAt.startsWith(day))}
              isWeek={days.length > 1}
              now={day === today ? now : null}
              onOpen={onOpen}
              onPickDay={onPickDay}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
