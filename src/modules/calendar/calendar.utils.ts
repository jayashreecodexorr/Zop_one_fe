import type { ZonedTime } from '@/shared/types/common.types';
import { addDays } from '@/shared/utils/format-date';
import { fromZoned, toZoned } from '@/shared/utils/time-zone';
import {
  DAYS_IN_WEEK,
  GRID_HOURS,
  MIN_EVENT_MINUTES,
  MINUTES_IN_DAY,
  MINUTES_IN_HOUR,
  MONTH_CELLS,
  SCHEDULE_DAYS,
} from './calendar.constants';
import type {
  CalendarDay,
  CalendarEvent,
  CalendarEventArgs,
  CalendarItem,
  CalendarSettings,
  CalendarView,
  HourRange,
} from './calendar.types';

const MINUTE_MS = 60_000;

const listDays = (from: string, count: number): string[] =>
  Array.from({ length: count }, (_, index) => addDays(from, index));

/** 0 is Sunday. A day has no time zone, so it is read as UTC. */
const weekdayIndex = (day: string): number => new Date(`${day}T00:00:00Z`).getUTCDay();

const sundayOf = (day: string): string => addDays(day, -weekdayIndex(day));

const firstOfMonth = (day: string): string => `${day.slice(0, 8)}01`;

/** The seven days of the week of this day, from Sunday. */
export const weekDays = (day: string): string[] => listDays(sundayOf(day), DAYS_IN_WEEK);

/** The 42 days of the month grid, from the Sunday before the 1st. */
export const monthDays = (day: string): string[] =>
  listDays(sundayOf(firstOfMonth(day)), MONTH_CELLS);

export const daysOf = (view: CalendarView, day: string): string[] => {
  if (view === 'day') return [day];
  if (view === 'week') return weekDays(day);
  return view === 'month' ? monthDays(day) : listDays(day, SCHEDULE_DAYS);
};

/** The day one step back or ahead: a day, a week, two weeks, or the 1st of the next month. */
export const stepDay = (view: CalendarView, day: string, step: 1 | -1): string => {
  if (view === 'day') return addDays(day, step);
  if (view === 'week') return addDays(day, step * DAYS_IN_WEEK);
  if (view === 'schedule') return addDays(day, step * SCHEDULE_DAYS);
  const date = new Date(`${firstOfMonth(day)}T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + step);
  return date.toISOString().slice(0, 10);
};

/** The UTC moments between which these days lie on the clock of the location. */
export const rangeOf = (days: readonly string[], timeZone: string): CalendarEventArgs => {
  const first = days[0] ?? '';
  return {
    from: fromZoned({ day: first, minutes: 0 }, timeZone),
    to: fromZoned({ day: addDays(days.at(-1) ?? first, 1), minutes: 0 }, timeZone),
  };
};

export const isSameMonth = (day: string, other: string): boolean =>
  day.slice(0, 7) === other.slice(0, 7);

const toItem = (event: CalendarEvent, timeZone: string, now: ZonedTime, time: number) => {
  const { day, minutes } = toZoned(event.startsAt, timeZone);
  const length = (Date.parse(event.endsAt) - Date.parse(event.startsAt)) / MINUTE_MS;
  const start = event.allDay ? 0 : minutes;
  const end = event.allDay
    ? MINUTES_IN_DAY
    : Math.min(MINUTES_IN_DAY, start + Math.max(length, MIN_EVENT_MINUTES));
  const isPast = event.allDay ? day < now.day : Date.parse(event.endsAt) <= time;
  return { ...event, day, start, end, isPast };
};

const byTime = (a: CalendarItem, b: CalendarItem): number =>
  a.day.localeCompare(b.day) ||
  Number(b.allDay) - Number(a.allDay) ||
  a.start - b.start ||
  a.title.localeCompare(b.title);

/** The events with their place on the clock of the location, in order of time. */
export const itemsOf = (
  events: readonly CalendarEvent[],
  timeZone: string,
  time: number,
): CalendarItem[] => {
  const now = toZoned(new Date(time).toISOString(), timeZone);
  return events.map((event) => toItem(event, timeZone, now, time)).sort(byTime);
};

export const buildDays = (
  days: readonly string[],
  items: readonly CalendarItem[],
  { closedWeekdays, holidays }: CalendarSettings,
  today: string,
): CalendarDay[] =>
  days.map((day) => {
    const ofDay = items.filter((item) => item.day === day);
    const holiday = holidays.find(({ date }) => date === day)?.name;
    return {
      day,
      isToday: day === today,
      isClosed: holiday !== undefined || closedWeekdays.includes(weekdayIndex(day)),
      holiday,
      allDay: ofDay.filter(({ allDay }) => allDay),
      timed: ofDay.filter(({ allDay }) => !allDay),
    };
  });

/** 8 AM to 9 PM, and more when an event or the time now would fall outside the grid. */
export const hoursOf = (days: readonly CalendarDay[], nowMinutes: number): HourRange => {
  const timed = days.flatMap((day) => day.timed);
  const now = days.some(({ isToday }) => isToday) ? [nowMinutes] : [];
  const starts = [...timed.map(({ start }) => start), ...now];
  const ends = [...timed.map(({ end }) => end), ...now.map((minutes) => minutes + 1)];
  return {
    from: Math.min(GRID_HOURS.from, ...starts.map((at) => Math.floor(at / MINUTES_IN_HOUR))),
    to: Math.max(GRID_HOURS.to, ...ends.map((at) => Math.ceil(at / MINUTES_IN_HOUR))),
  };
};
