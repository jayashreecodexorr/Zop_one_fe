import { addDays } from '@/shared/utils/format-date';
import { DAYS_IN_WEEK } from './appointments.constants';

const DAY_MONTH = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });

/** "Dec 21 – Dec 27" for the week that starts on this day. */
export const weekLabel = (start: string): string =>
  `${DAY_MONTH.format(new Date(`${start}T12:00`))} – ${DAY_MONTH.format(
    new Date(`${addDays(start, DAYS_IN_WEEK - 1)}T12:00`),
  )}`;
