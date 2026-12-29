import type { SelectOption } from '@/shared/types/common.types';
import type {
  CalendarKind,
  CalendarKindConfig,
  CalendarMode,
  CreateChoice,
} from './calendar.types';

export const CALENDAR_TEXT = {
  TODAY: 'Today',
  PREVIOUS: 'Previous',
  NEXT: 'Next',
  VIEW: 'View',
  SEARCH: 'Search customer or title',
  CREATE: 'Create',
  MY_CALENDARS: 'My calendars',
  PEOPLE: 'Everyone',
  PEOPLE_LABEL: 'Salesperson',
  PREVIOUS_MONTH: 'Previous month',
  NEXT_MONTH: 'Next month',
  MORE: (count: number) => `+${count} more`,
  MORE_SHORT: (count: number) => `+${count}`,
  CUSTOMER: 'Customer',
  DUE: 'Due',
  OWNER: 'Assigned to',
  OPEN_LEAD: 'Open lead',
  MARK_DONE: 'Mark done',
  DONE: 'Done',
} as const;

export const CALENDAR_KINDS: Readonly<Record<CalendarKind, CalendarKindConfig>> = {
  appointment: { label: 'Appointments', color: 'bg-primary text-white', accent: 'accent-primary' },
  test_drive: { label: 'Test drives', color: 'bg-success text-white', accent: 'accent-success' },
  task: { label: 'Tasks', color: 'bg-warning text-white', accent: 'accent-warning' },
};

export const KIND_ORDER: readonly CalendarKind[] = ['appointment', 'test_drive', 'task'];

export const MODE_OPTIONS: readonly SelectOption<CalendarMode>[] = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
];

export const CREATE_OPTIONS: readonly SelectOption<CreateChoice>[] = [
  { value: 'appointment', label: 'Appointment' },
  { value: 'task', label: 'Task' },
];

export const WEEKDAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const;
export const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
export const HOUR_PX = 80;
/** The day grid opens scrolled to 8 AM. */
export const FIRST_HOUR_SHOWN = 8;
/** A task fills half an hour on the grid. */
export const TASK_MINUTES = 30;
/** Events listed in a month cell before "+N more". */
export const MONTH_CELL_EVENTS = 3;
/** Entries side by side in a week column; more show as "+N". */
export const WEEK_COLUMNS = 3;
export const DAYS_IN_WEEK = 7;
export const MONTH_CELLS = 42;
