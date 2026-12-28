const SECONDS_IN_MINUTE = 60;

/** "4:05" for 245 seconds. */
export const formatClock = (seconds: number): string =>
  `${Math.floor(seconds / SECONDS_IN_MINUTE)}:${String(seconds % SECONDS_IN_MINUTE).padStart(2, '0')}`;

const SECOND_MS = 1000;

/** Whole seconds from `iso` until now. */
export const secondsSince = (iso: string): number =>
  Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / SECOND_MS));
