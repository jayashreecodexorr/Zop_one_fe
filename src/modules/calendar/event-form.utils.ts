import type { ZonedTime } from '@/shared/types/common.types';
import { addDays } from '@/shared/utils/format-date';
import { fromZoned } from '@/shared/utils/time-zone';
import { DURATION_OPTIONS, GRID_HOURS, MINUTES_IN_HOUR } from './calendar.constants';
import type { CalendarItem, CreateCalendarEventDto, EventFormValues } from './calendar.types';

const MINUTE_MS = 60_000;
const FIRST_HOUR = 10;
const DEFAULT_DURATION = '60';

const pad = (value: number): string => String(value).padStart(2, '0');

const timeOfMinutes = (minutes: number): string =>
  `${pad(Math.floor(minutes / MINUTES_IN_HOUR))}:${pad(minutes % MINUTES_IN_HOUR)}`;

/** Minutes since midnight of the value of a time field, for example "10:30". */
export const minutesOfTime = (time: string): number => {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return hours * MINUTES_IN_HOUR + minutes;
};

/** A new event starts at the next full hour today, or at 10 AM on another day. */
const nextStart = (day: string, now: ZonedTime): Pick<EventFormValues, 'day' | 'time'> => {
  const nextHour = Math.max(GRID_HOURS.from, Math.floor(now.minutes / MINUTES_IN_HOUR) + 1);
  if (day <= now.day && nextHour < GRID_HOURS.to) {
    return { day: now.day, time: timeOfMinutes(nextHour * MINUTES_IN_HOUR) };
  }
  return { day: day <= now.day ? addDays(now.day, 1) : day, time: `${FIRST_HOUR}:00` };
};

/** What the form shows first: the event, or empty fields with a time to start from. */
export const firstValues = (
  event: CalendarItem | undefined,
  day: string,
  now: ZonedTime,
): EventFormValues => {
  if (!event) {
    return {
      ...nextStart(day, now),
      leadId: '',
      title: '',
      duration: DEFAULT_DURATION,
      ownerId: '',
      vehicle: '',
    };
  }
  const minutes = String((Date.parse(event.endsAt) - Date.parse(event.startsAt)) / MINUTE_MS);
  return {
    day: event.day,
    time: event.allDay ? `${FIRST_HOUR}:00` : timeOfMinutes(event.start),
    leadId: event.leadId ?? '',
    title: event.title,
    duration: DURATION_OPTIONS.some(({ value }) => value === minutes) ? minutes : DEFAULT_DURATION,
    ownerId: event.ownerId ?? '',
    vehicle: event.vehicle,
  };
};

/** The start and end in UTC of the day and time typed on the clock of the location. */
export const timesOf = (
  { day, time, duration }: EventFormValues,
  allDay: boolean,
  timeZone: string,
): Pick<CreateCalendarEventDto, 'startsAt' | 'endsAt' | 'allDay'> => {
  if (allDay) {
    return {
      allDay,
      startsAt: fromZoned({ day, minutes: 0 }, timeZone),
      endsAt: fromZoned({ day: addDays(day, 1), minutes: 0 }, timeZone),
    };
  }
  const startsAt = fromZoned({ day, minutes: minutesOfTime(time) }, timeZone);
  const endsAt = new Date(Date.parse(startsAt) + Number(duration) * MINUTE_MS).toISOString();
  return { allDay, startsAt, endsAt };
};
