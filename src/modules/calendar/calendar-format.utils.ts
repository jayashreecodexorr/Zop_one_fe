import type { CalendarItem, CalendarView } from './calendar.types';
import { daysOf, isSameMonth } from './calendar.utils';

const utc = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' });

/** Days and hours have no time zone here: they are already the ones of the location. */
const MONTH_YEAR = utc({ month: 'long', year: 'numeric' });
const SHORT_MONTH = utc({ month: 'short' });
const SHORT_MONTH_YEAR = utc({ month: 'short', year: 'numeric' });
const FULL_DAY = utc({ month: 'long', day: 'numeric', year: 'numeric' });
const LONG_DAY = utc({ weekday: 'long', month: 'long', day: 'numeric' });
const WEEKDAY = utc({ weekday: 'short' });
const TIME = utc({ hour: 'numeric', minute: '2-digit' });

const dateOf = (day: string): Date => new Date(`${day}T00:00:00Z`);

export const monthTitle = (day: string): string => MONTH_YEAR.format(dateOf(day));

/** "December 2026", or "Dec 2026 – Jan 2027" when the days shown lie in two months. */
export const titleOf = (view: CalendarView, day: string): string => {
  if (view === 'day') return FULL_DAY.format(dateOf(day));
  if (view === 'month') return monthTitle(day);
  const days = daysOf(view, day);
  const [first, last] = [days[0] ?? day, days.at(-1) ?? day];
  if (isSameMonth(first, last)) return monthTitle(first);
  const start = first.slice(0, 4) === last.slice(0, 4) ? SHORT_MONTH : SHORT_MONTH_YEAR;
  return `${start.format(dateOf(first))} – ${SHORT_MONTH_YEAR.format(dateOf(last))}`;
};

/** "SUN". */
export const weekdayOf = (day: string): string => WEEKDAY.format(dateOf(day)).toUpperCase();

/** "Tuesday, December 29". */
export const longDay = (day: string): string => LONG_DAY.format(dateOf(day));

/** "10 AM" or "10:30 AM", from the minutes since midnight. */
export const timeLabel = (minutes: number): string =>
  TIME.format(new Date(minutes * 60_000)).replace(':00', '');

/** "10 – 11 AM", or "11:30 AM – 12:30 PM". */
export const timeRange = ({ start, startsAt, endsAt }: CalendarItem): string => {
  const minutes = (Date.parse(endsAt) - Date.parse(startsAt)) / 60_000;
  const [from, to] = [timeLabel(start), timeLabel(start + minutes)];
  return from.slice(-2) === to.slice(-2) ? `${from.slice(0, -3)} – ${to}` : `${from} – ${to}`;
};

/** The name on the box: a task has its title, a booking its customer. */
export const nameOf = ({ type, title, customerName }: CalendarItem): string =>
  type === 'task' ? title : customerName;

/** "Test drive · Michael Smith" for a screen reader, with the time. */
export const describe = (event: CalendarItem): string =>
  event.allDay ? event.title : `${event.title}, ${timeRange(event)}`;
