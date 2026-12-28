import { ChevronDown, Plus } from 'lucide-react';
import { FilterSelect } from '@/shared/components/ui/select';
import { cn } from '@/shared/utils/cn';
import { CALENDAR_KINDS, CALENDAR_TEXT, CREATE_OPTIONS, KIND_ORDER } from '../calendar.constants';
import type { CalendarSideProps } from '../calendar.types';
import { MiniMonth } from './mini-month';

/** Create, the small month, whose calendar (managers) and which kinds of entries show. */
export function CalendarSide({
  day,
  onDayChange,
  shown,
  onShownChange,
  people,
  owner,
  onOwnerChange,
  onCreate,
}: CalendarSideProps) {
  return (
    <aside className="flex shrink-0 flex-col gap-4 lg:w-60">
      <details
        className="relative w-fit"
        onBlur={({ currentTarget, relatedTarget }) => {
          if (!currentTarget.contains(relatedTarget)) currentTarget.open = false;
        }}
      >
        <summary className="flex h-12 list-none items-center gap-2 rounded-2xl bg-white px-4 font-medium shadow-md hover:bg-slate-50">
          <Plus size={20} />
          {CALENDAR_TEXT.CREATE}
          <ChevronDown size={16} />
        </summary>
        <ul
          tabIndex={-1}
          className="border-line absolute left-0 z-20 mt-1 w-44 rounded-xl border bg-white p-1 shadow-lg"
        >
          {CREATE_OPTIONS.map(({ value, label }) => (
            <li key={value}>
              <button
                type="button"
                onClick={({ currentTarget }) => {
                  currentTarget.closest('details')?.removeAttribute('open');
                  onCreate(value);
                }}
                className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-100"
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      </details>
      <MiniMonth day={day} onPick={onDayChange} />
      {people.length > 0 && (
        <FilterSelect
          label={CALENDAR_TEXT.PEOPLE}
          options={people.map(({ id, name }) => ({ value: id, label: name }))}
          value={owner}
          onChange={onOwnerChange}
          className="w-full"
        />
      )}
      <section className="px-1">
        <h3 className="mb-1 text-sm font-medium">{CALENDAR_TEXT.MY_CALENDARS}</h3>
        {KIND_ORDER.map((kind) => {
          const isShown = shown.includes(kind);
          return (
            <label
              key={kind}
              className="flex cursor-pointer items-center gap-2.5 rounded-md px-1 py-1.5 text-sm hover:bg-slate-100"
            >
              <input
                type="checkbox"
                checked={isShown}
                onChange={() =>
                  onShownChange(isShown ? shown.filter((item) => item !== kind) : [...shown, kind])
                }
                className={cn('size-4', CALENDAR_KINDS[kind].accent)}
              />
              {CALENDAR_KINDS[kind].label}
            </label>
          );
        })}
      </section>
    </aside>
  );
}
