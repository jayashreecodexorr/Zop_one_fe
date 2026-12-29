import { ALL_DAY_EVENTS, CALENDAR_TEXT } from '../calendar.constants';
import type { AllDayRowProps } from '../calendar-props.types';
import { EventChip } from './event-chip';

/** Holidays and tasks without a time, above the hours. */
export function AllDayRow({ days, onOpen, onMore }: AllDayRowProps) {
  return (
    <div className="flex">
      <span className="text-muted w-14 shrink-0 py-1.5 pr-2 text-right text-micro">
        {CALENDAR_TEXT.ALL_DAY}
      </span>
      {days.map(({ day, holiday, allDay }) => {
        const more = allDay.length - ALL_DAY_EVENTS;
        return (
          <div
            key={day}
            className="border-line flex min-h-6.5 min-w-0 flex-1 flex-col gap-0.5 border-l py-1 pr-1.5"
          >
            {holiday && (
              <span
                title={`${holiday} · ${CALENDAR_TEXT.CLOSED}`}
                className="rounded-event h-4.5 truncate bg-slate-200 px-1 text-micro leading-4.5! font-medium"
              >
                {holiday} · {CALENDAR_TEXT.CLOSED}
              </span>
            )}
            {allDay.slice(0, more > 0 ? ALL_DAY_EVENTS : undefined).map((event) => (
              <EventChip key={event.id} event={event} onOpen={onOpen} />
            ))}
            {more > 0 && (
              <button
                type="button"
                onClick={({ currentTarget }) => onMore(day, allDay, currentTarget)}
                className="rounded-event px-1.5 text-left text-caption font-medium hover:bg-slate-100"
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
