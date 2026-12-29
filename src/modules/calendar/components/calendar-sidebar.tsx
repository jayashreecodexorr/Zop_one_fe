import { cn } from '@/shared/utils/cn';
import { CALENDAR_TEXT, EVENT_TYPES } from '../calendar.constants';
import type { CalendarSidebarProps } from '../calendar-props.types';
import { weekDays } from '../calendar.utils';
import { CreateMenu } from './create-menu';
import { MiniMonth } from './mini-month';

/** Create, the small month, and which kinds of events show. */
export function CalendarSidebar({
  view,
  day,
  today,
  onDayPick,
  types,
  hidden,
  onHiddenChange,
  onCreate,
}: CalendarSidebarProps) {
  return (
    <aside className="flex shrink-0 flex-col gap-4 lg:w-59 lg:overflow-y-auto lg:pb-2">
      {onCreate && <CreateMenu types={types} onCreate={onCreate} />}
      <MiniMonth
        day={day}
        today={today}
        selected={view === 'day' ? [day] : weekDays(day)}
        onPick={onDayPick}
      />
      <section className="px-1">
        <h3 className="mb-1 text-compact font-semibold">{CALENDAR_TEXT.MY_CALENDARS}</h3>
        {types.map((type) => {
          const isHidden = hidden.includes(type);
          return (
            <label
              key={type}
              className="flex cursor-pointer items-center gap-2.5 rounded-md px-1 py-1.5 text-compact hover:bg-slate-100"
            >
              <input
                type="checkbox"
                checked={!isHidden}
                onChange={() =>
                  onHiddenChange(
                    isHidden ? hidden.filter((item) => item !== type) : [...hidden, type],
                  )
                }
                className={cn('size-4', EVENT_TYPES[type].accent)}
              />
              {EVENT_TYPES[type].plural}
            </label>
          );
        })}
        <p className="text-muted mt-2 flex items-center gap-2.5 px-1 text-caption">
          <span className="h-3.5 w-4 rounded-sm border border-dashed border-slate-500" />
          {CALENDAR_TEXT.LEGEND}
        </p>
      </section>
    </aside>
  );
}
