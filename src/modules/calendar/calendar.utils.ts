import type { Appointment } from '@/modules/appointments';
import type { Task } from '@/modules/tasks';
import { addDays, localDateTime } from '@/shared/utils/format-date';
import { DAYS_IN_WEEK, HOUR_PX, MONTH_CELLS, TASK_MINUTES } from './calendar.constants';
import type { CalendarEvent, CalendarMode, DayRange, PlacedEvent } from './calendar.types';

const MINUTES_IN_HOUR = 60;
const MONTH_YEAR = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });
const FULL_DAY = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
});
const WEEKDAY = new Intl.DateTimeFormat('en-US', { weekday: 'short' });
const HOUR = new Intl.DateTimeFormat('en-US', { hour: 'numeric' });

const dateOf = (day: string): Date => new Date(`${day}T12:00`);

/** The Sunday that starts the week of this day. */
const sundayOf = (day: string): string => addDays(day, -dateOf(day).getDay());

const firstOfMonth = (day: string): string => `${day.slice(0, 8)}01`;

/** The 42 days of the month grid, from the Sunday before the 1st. */
export const monthDays = (day: string): string[] => {
  const start = sundayOf(firstOfMonth(day));
  return Array.from({ length: MONTH_CELLS }, (_, index) => addDays(start, index));
};

/** The days shown by the day or week view. */
export const daysOf = (mode: CalendarMode, day: string): string[] =>
  mode === 'day'
    ? [day]
    : Array.from({ length: DAYS_IN_WEEK }, (_, index) => addDays(sundayOf(day), index));

/** First and last day to load, both included. */
export const rangeOf = (mode: CalendarMode, day: string): DayRange => {
  const days = mode === 'month' ? monthDays(day) : daysOf(mode, day);
  return { from: days[0] ?? day, to: days.at(-1) ?? day };
};

/** The day one step back or ahead: a day, a week, or the 1st of the next month. */
export const stepDay = (mode: CalendarMode, day: string, step: 1 | -1): string => {
  if (mode === 'day') return addDays(day, step);
  if (mode === 'week') return addDays(day, step * DAYS_IN_WEEK);
  const date = dateOf(firstOfMonth(day));
  date.setMonth(date.getMonth() + step);
  return localDateTime(date).slice(0, 10);
};

export const titleOf = (mode: CalendarMode, day: string): string =>
  mode === 'day' ? FULL_DAY.format(dateOf(day)) : MONTH_YEAR.format(dateOf(day));

export const weekdayOf = (day: string): string => WEEKDAY.format(dateOf(day)).toUpperCase();

export const hourLabel = (hour: number): string => HOUR.format(new Date(2026, 0, 1, hour));

export const isSameMonth = (day: string, other: string): boolean =>
  day.slice(0, 7) === other.slice(0, 7);

export const minutesOf = (startsAt: string): number => {
  const [hours = 0, minutes = 0] = startsAt.slice(11, 16).split(':').map(Number);
  return hours * MINUTES_IN_HOUR + minutes;
};

const endOf = (event: CalendarEvent): number =>
  minutesOf(event.starts_at) + Math.max(event.minutes, TASK_MINUTES);

/** Top and height of an event on the day grid, in pixels. */
export const boxOf = ({ starts_at: startsAt, minutes }: CalendarEvent): [number, number] => [
  (minutesOf(startsAt) / MINUTES_IN_HOUR) * HOUR_PX,
  (Math.max(minutes, TASK_MINUTES) / MINUTES_IN_HOUR) * HOUR_PX,
];

/** Appointments and tasks as one list, by time. */
export const eventsOf = (appointments: Appointment[], tasks: Task[]): CalendarEvent[] =>
  [
    ...appointments.map((appointment): CalendarEvent => ({
      id: appointment.id,
      kind: appointment.type === 'test_drive' ? 'test_drive' : 'appointment',
      title: appointment.customer,
      starts_at: appointment.starts_at.slice(0, 16),
      minutes: appointment.duration_minutes,
      isDone: appointment.state === 'left',
      appointment,
    })),
    ...tasks.map((task): CalendarEvent => ({
      id: task.id,
      kind: 'task',
      title: task.title,
      starts_at: task.due_at.slice(0, 16),
      minutes: TASK_MINUTES,
      isDone: task.done_at !== null,
      task,
    })),
  ].sort((a, b) => a.starts_at.localeCompare(b.starts_at));

/** Events of one day side by side where they overlap, as Google-style columns. */
export const placeDay = (events: CalendarEvent[]): PlacedEvent[] => {
  const placed: PlacedEvent[] = [];
  let group: PlacedEvent[] = [];
  let groupIndex = 0;
  let groupEnd = 0;
  const close = () => {
    const columns = Math.max(...group.map(({ column }) => column)) + 1;
    for (const item of group) item.columns = columns;
    group = [];
    groupIndex += 1;
  };
  for (const event of events) {
    const start = minutesOf(event.starts_at);
    const end = endOf(event);
    if (group.length > 0 && start >= groupEnd) close();
    const busy = new Set(
      group.filter((item) => endOf(item.event) > start).map(({ column }) => column),
    );
    let column = 0;
    while (busy.has(column)) column += 1;
    const item = { event, column, columns: 1, group: groupIndex };
    group.push(item);
    placed.push(item);
    groupEnd = Math.max(groupEnd, end);
  }
  if (group.length > 0) close();
  return placed;
};
