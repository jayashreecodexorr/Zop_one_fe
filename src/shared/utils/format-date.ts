const TIME = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });
/** Every date in the UI is shown in full, for example Dec 22, 2026. */
const DAY = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const SECONDS_IN_MINUTE = 60;

const startOfDay = (date: Date): number =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

export const formatTime = (iso: string): string => TIME.format(new Date(iso));

export const formatDay = (iso: string): string => DAY.format(new Date(iso));

/** "Dec 9, 2026, 5:00 PM". */
export const formatDateTime = (iso: string): string => {
  const date = new Date(iso);
  return `${DAY.format(date)}, ${TIME.format(date)}`;
};

/** "Dec 9, 2026 at 5:00 PM". */
export const formatLongDateTime = (iso: string): string => {
  const date = new Date(iso);
  return `${DAY.format(date)} at ${TIME.format(date)}`;
};

/** The time for today, the full date for other days. */
export const formatShort = (iso: string): string =>
  startOfDay(new Date(iso)) === startOfDay(new Date()) ? formatTime(iso) : formatDay(iso);

export const formatDuration = (seconds: number): string =>
  `${Math.floor(seconds / SECONDS_IN_MINUTE)}m ${seconds % SECONDS_IN_MINUTE}s`;

const pad = (value: number): string => String(value).padStart(2, '0');

/** "2026-12-17T10:00" in local time: the value of a datetime-local field, and the API format. */
export const localDateTime = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;

/** `days` from today at `hour`:00, for example tomorrow at 10 AM. */
export const dayAt = (days: number, hour: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return localDateTime(date);
};

const MINUTE_MS = 60 * 1000;
const MINUTES_IN_HOUR = 60;

/** "just now", "2 min ago", "3 h ago", or the day. */
export const formatAgo = (iso: string, now = new Date()): string => {
  const minutes = Math.floor((now.getTime() - new Date(iso).getTime()) / MINUTE_MS);
  if (minutes < 1) return 'just now';
  if (minutes < MINUTES_IN_HOUR) return `${minutes} min ago`;
  if (minutes < MINUTES_IN_HOUR * 24) return `${Math.floor(minutes / MINUTES_IN_HOUR)} h ago`;
  return formatDay(iso);
};

/** Today as YYYY-MM-DD in local time. */
export const todayKey = (): string => localDateTime(new Date()).slice(0, 10);

/** The day `days` after a YYYY-MM-DD day. */
export const addDays = (day: string, days: number): string => {
  const date = new Date(`${day}T12:00`);
  date.setDate(date.getDate() + days);
  return localDateTime(date).slice(0, 10);
};

/** Monday of the week of a YYYY-MM-DD day. */
export const weekStartOf = (day: string): string =>
  addDays(day, -((new Date(`${day}T12:00`).getDay() + 6) % 7));
