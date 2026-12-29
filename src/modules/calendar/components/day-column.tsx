import { Bone } from '@/shared/components/ui/skeletons';
import { cn } from '@/shared/utils/cn';
import { CALENDAR_TEXT, HOUR_PX, MINUTES_IN_HOUR } from '../calendar.constants';
import type { DayColumnProps } from '../calendar-props.types';
import { layoutEvents } from '../layout-events';
import { EventBlock } from './event-block';
import { NowIndicator } from './now-indicator';

/** While loading, one grey block in every three hours; each day starts at another hour. */
const LOADING_STEP = 3;

/** The hours of one day with its events; the ones that do not fit are behind "+N more". */
export function DayColumn({ day, hours, nowMinutes, isLoading, onOpen, onMore }: DayColumnProps) {
  const { placed, hidden } = layoutEvents(day.timed);
  const topOf = (minutes: number) => (minutes / MINUTES_IN_HOUR - hours.from) * HOUR_PX;

  return (
    <div
      data-day={day.day}
      className={cn('border-line relative min-w-0 flex-1 border-l', day.isClosed && 'bg-closed')}
    >
      {Array.from({ length: hours.to - hours.from }, (_, index) => (
        <div key={index} className="border-line border-b" style={{ height: HOUR_PX }}>
          <div className="border-line/70 h-1/2 border-b border-dashed" />
        </div>
      ))}
      {isLoading &&
        Array.from({ length: Math.ceil((hours.to - hours.from) / LOADING_STEP) }, (_, index) => (
          <div
            key={index}
            className="absolute inset-x-0 pr-2 pl-0.5"
            style={{
              top: (index * LOADING_STEP + (Number(day.day.slice(8)) % LOADING_STEP)) * HOUR_PX,
            }}
          >
            <Bone className="h-12" />
          </div>
        ))}
      {placed.map((item) => (
        <EventBlock key={item.item.id} placed={item} fromHour={hours.from} onOpen={onOpen} />
      ))}
      {hidden.map(({ start, column, columns, items }) => (
        <button
          key={items[0]?.id}
          type="button"
          onClick={({ currentTarget }) => onMore(day.day, items, currentTarget)}
          className="rounded-event text-ink absolute h-5 overflow-hidden bg-slate-200 text-micro whitespace-nowrap font-semibold hover:bg-slate-300"
          style={{
            top: topOf(start),
            left: `${(column / columns) * 100}%`,
            width: `calc(${100 / columns}% - 2px)`,
          }}
        >
          {CALENDAR_TEXT.MORE(items.length)}
        </button>
      ))}
      {day.isToday && <NowIndicator top={topOf(nowMinutes)} />}
    </div>
  );
}
