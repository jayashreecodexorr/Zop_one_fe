import type { LabelledTone, SelectOption } from '@/shared/types/common.types';
import type {
  CalendarEventStatus,
  CalendarEventType,
  CalendarView,
  EventTypeConfig,
} from './calendar.types';

export const CALENDAR_EVENT_TYPES = [
  'showroom_visit',
  'appointment',
  'test_drive',
  'task',
] as const;

/** The color values (--color-visit, ...) live in the theme in src/app/globals.css. */
export const EVENT_TYPES: Readonly<Record<CalendarEventType, EventTypeConfig>> = {
  showroom_visit: {
    label: 'Showroom visit',
    plural: 'Showroom visits',
    box: 'bg-visit-soft border-visit text-visit-ink',
    openBox: 'border-visit text-visit-ink',
    square: 'bg-visit',
    accent: 'accent-visit',
  },
  appointment: {
    label: 'Appointment',
    plural: 'Appointments',
    box: 'bg-meeting-soft border-meeting text-meeting-ink',
    openBox: 'border-meeting text-meeting-ink',
    square: 'bg-meeting',
    accent: 'accent-meeting',
  },
  test_drive: {
    label: 'Test drive',
    plural: 'Test drives',
    box: 'bg-drive-soft border-drive text-drive-ink',
    openBox: 'border-drive text-drive-ink',
    square: 'bg-drive',
    accent: 'accent-drive',
  },
  task: {
    label: 'Task',
    plural: 'Tasks',
    box: 'bg-task-soft border-task text-task-ink',
    openBox: 'border-task text-task-ink',
    square: 'bg-task',
    accent: 'accent-task',
  },
};

export const EVENT_STATUSES: Readonly<Record<CalendarEventStatus, LabelledTone>> = {
  confirmed: { label: 'Confirmed', tone: 'success' },
  not_confirmed: { label: 'Not confirmed', tone: 'warning' },
  checked_in: { label: 'Checked in', tone: 'success' },
  no_show: { label: 'No show', tone: 'danger' },
};

export const VIEW_OPTIONS: readonly SelectOption<CalendarView>[] = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'schedule', label: 'Schedule' },
];

export const CALENDAR_TEXT = {
  TODAY: 'Today',
  PREVIOUS: 'Previous',
  NEXT: 'Next',
  VIEW: 'View',
  CREATE: 'Create',
  MY_CALENDARS: 'My calendars',
  SALESPERSON: 'Salesperson',
  LEGEND: 'Not confirmed',
  PREVIOUS_MONTH: 'Previous month',
  NEXT_MONTH: 'Next month',
  ALL_DAY: 'All day',
  CLOSED: 'Closed',
  MORE: (count: number) => `+${count} more`,
  NO_MATCHES: 'No matching events',
  DONE: 'Done',
  MARK_DONE: 'Mark done',
  MARK_NOT_DONE: 'Mark not done',
} as const;

/** Shown over the grid when nothing is planned. */
export const EMPTY_TEXT: Readonly<Record<CalendarView, string>> = {
  day: 'No events this day',
  week: 'No events this week',
  month: 'No events this month',
  schedule: 'No events in these days',
};

export const POPOVER_TEXT = {
  EDIT: 'Edit',
  DELETE: 'Delete',
  MORE: 'More',
  CLOSE: 'Close',
  STOCK: 'Stock',
  SALES: 'Sales',
  BDC: 'BDC',
  OPEN_LEAD: 'Open lead',
  CHECK_IN: 'Check in',
  RESCHEDULE: 'Reschedule',
  CONFIRM: 'Mark confirmed',
  UNCONFIRM: 'Mark not confirmed',
  NO_SHOW: 'Mark no show',
  UPDATED: 'Calendar updated',
  DELETED: 'Deleted from the calendar',
} as const;

export const FORM_TEXT = {
  NEW: 'New',
  TYPE: 'Type',
  SAVE: 'Save',
  EDIT: 'Edit',
  RESCHEDULE: 'Reschedule',
  CUSTOMER: 'Customer',
  CHOOSE_CUSTOMER: 'Choose a customer',
  TITLE: 'Title',
  DATE: 'Date',
  START: 'Start time',
  DURATION: 'Duration',
  NO_TIME: 'No time (all day)',
  VEHICLE: 'Vehicle',
  LEAD_OWNER: 'Salesperson of the lead',
  REQUIRED: 'This field is required',
  PAST: 'Choose a time from now on',
  CREATED: 'Added to the calendar',
} as const;

export const DELETE_TEXT = {
  TITLE: 'Delete from calendar',
  BODY: 'will be removed from the calendar. This cannot be undone.',
} as const;

const DURATIONS = [15, 30, 45, 60, 90, 120, 180, 240] as const;
export const DURATION_OPTIONS: readonly SelectOption<string>[] = DURATIONS.map((minutes) => ({
  value: String(minutes),
  label:
    minutes < 60 ? `${minutes} min` : minutes === 60 ? '1 hour' : `${String(minutes / 60)} hours`,
}));

export const WEEKDAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const;

export const MINUTES_IN_HOUR = 60;
export const MINUTES_IN_DAY = 1440;
export const HOUR_PX = 56;
/** 8 AM to 9 PM; the grid grows when an event or the time now is outside. */
export const GRID_HOURS = { from: 8, to: 21 } as const;
/** A shorter event is drawn this long, so its line stays readable. */
export const MIN_EVENT_MINUTES = 20;
/** Up to this length an event is one line, and from an hour on it also shows the vehicle. */
export const ONE_LINE_MINUTES = 30;
export const VEHICLE_MINUTES = 60;
/** Events side by side in a day; the rest stand behind "+N more". */
export const MAX_COLUMNS = 3;
/** Events listed in a month cell, and in the "All day" row, before "+N more". */
export const MONTH_CELL_EVENTS = 3;
export const ALL_DAY_EVENTS = 2;
export const DAYS_IN_WEEK = 7;
export const MONTH_CELLS = 42;
/** Days of the schedule list. */
export const SCHEDULE_DAYS = 14;
