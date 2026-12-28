import { CALENDAR_TEXT, HOUR_PX, HOURS, WEEK_COLUMNS } from '../calendar.constants';
import type { DayColumnProps, PlacedEvent } from '../calendar.types';
import { boxOf, minutesOf, placeDay } from '../calendar.utils';
import { EventChip } from './event-chip';

const MINUTES_IN_HOUR = 60;

/** The hours of one day with its entries; in a week, more than three side by side become "+N". */
export function DayColumn({ day, events, isWeek, now, onOpen, onPickDay }: DayColumnProps) {
  const limit = isWeek ? WEEK_COLUMNS : Number.POSITIVE_INFINITY;
  const placed = placeDay(events);
  const isCrowded = ({ columns }: PlacedEvent) => columns > limit;
  const shown = placed.filter((item) => !isCrowded(item) || item.column < limit - 1);
  const crowdedGroups = [...new Set(placed.filter(isCrowded).map(({ group }) => group))];
  const at = (column: number, columns: number) => ({
    left: `${(column / columns) * 100}%`,
    width: `${100 / columns}%`,
  });

  return (
    <div className="border-line relative flex-1 border-l">
      {HOURS.map((hour) => (
        <div key={hour} className="border-line border-t" style={{ height: HOUR_PX }} />
      ))}
      {shown.map((item) => {
        const [top, height] = boxOf(item.event);
        return (
          <div
            key={item.event.id}
            className="absolute px-0.5"
            style={{ top, height, ...at(item.column, Math.min(item.columns, limit)) }}
          >
            <EventChip event={item.event} onOpen={onOpen} isBlock />
          </div>
        );
      })}
      {crowdedGroups.map((group) => {
        const members = placed.filter((item) => item.group === group);
        const hidden = members.filter(({ column }) => column >= limit - 1).length;
        const top = Math.min(...members.map(({ event }) => boxOf(event)[0]));
        return (
          <div
            key={group}
            className="absolute px-0.5"
            style={{ top, height: HOUR_PX / 2, ...at(limit - 1, limit) }}
          >
            <button
              type="button"
              onClick={() => onPickDay(day)}
              title={CALENDAR_TEXT.MORE(hidden)}
              className="text-ink size-full rounded-md bg-slate-200 text-xs font-semibold hover:bg-slate-300"
            >
              {CALENDAR_TEXT.MORE_SHORT(hidden)}
            </button>
          </div>
        );
      })}
      {now && (
        <div
          className="bg-danger pointer-events-none absolute right-0 left-0 z-10 h-0.5"
          style={{ top: (minutesOf(now) / MINUTES_IN_HOUR) * HOUR_PX }}
        >
          <span className="bg-danger absolute -top-1 -left-1.5 size-3 rounded-full" />
        </div>
      )}
    </div>
  );
}
