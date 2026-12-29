import type { ZonedTime } from '../types/common.types';

const MINUTE_MS = 60_000;
const MINUTES_IN_HOUR = 60;

const formatters = new Map<string, Intl.DateTimeFormat>();

/** Making a formatter is slow, so each time zone keeps one. */
const formatterOf = (timeZone: string): Intl.DateTimeFormat => {
  const saved = formatters.get(timeZone);
  if (saved) return saved;
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
  formatters.set(timeZone, formatter);
  return formatter;
};

/** The day and the minute of the day that a clock in this time zone shows. */
export const toZoned = (iso: string, timeZone: string): ZonedTime => {
  const parts = formatterOf(timeZone).formatToParts(new Date(iso));
  const read = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((part) => part.type === type)?.value ?? '';
  return {
    day: `${read('year')}-${read('month')}-${read('day')}`,
    minutes: Number(read('hour')) * MINUTES_IN_HOUR + Number(read('minute')),
  };
};

/** The UTC moment at which a clock in this time zone shows this day and minute. */
export const fromZoned = ({ day, minutes }: ZonedTime, timeZone: string): string => {
  const wanted = Date.parse(`${day}T00:00:00Z`) + minutes * MINUTE_MS;
  const offsetAt = (time: number): number => {
    const zoned = toZoned(new Date(time).toISOString(), timeZone);
    return Date.parse(`${zoned.day}T00:00:00Z`) + zoned.minutes * MINUTE_MS - time;
  };
  // The second pass is right on the days the clock changes
  const guess = wanted - offsetAt(wanted);
  return new Date(wanted - offsetAt(guess)).toISOString();
};
