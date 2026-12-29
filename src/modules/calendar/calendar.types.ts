import type { UserSummary } from '@/shared/types/user.types';
import type { CALENDAR_EVENT_TYPES } from './calendar.constants';

export type CalendarEventType = (typeof CALENDAR_EVENT_TYPES)[number];

export type CalendarView = 'day' | 'week' | 'month' | 'schedule';

/** Of a booking; a task has none, only isDone. */
export type CalendarEventStatus = 'confirmed' | 'not_confirmed' | 'checked_in' | 'no_show';

/** An entry of GET /calendar/events. Times are UTC; the screen shows them in the location's zone. */
export interface CalendarEvent {
  id: string;
  type: CalendarEventType;
  title: string;
  startsAt: string;
  endsAt: string;
  /** A task without a time: it stands in the "All day" row. */
  allDay: boolean;
  status: CalendarEventStatus | null;
  leadId: string | null;
  customerName: string;
  vehicle: string;
  stockNumber: string | null;
  phone: string;
  ownerId: string | null;
  ownerName: string | null;
  bdcName: string | null;
  /** Tasks only. */
  isDone?: boolean;
}

/** Query of GET /calendar/events: UTC moments, `to` not included. */
export interface CalendarEventArgs {
  from: string;
  to: string;
  owner?: string;
}

export interface CalendarHoliday {
  /** YYYY-MM-DD. */
  date: string;
  name: string;
}

/** Response of GET /calendar/settings: what the location says about its days. */
export interface CalendarSettings {
  /** IANA name, for example "America/Toronto". */
  timeZone: string;
  /** Weekdays the location is closed; 0 is Sunday. */
  closedWeekdays: number[];
  holidays: CalendarHoliday[];
  salespeople: UserSummary[];
}

/** Body of POST /calendar/events. */
export interface CreateCalendarEventDto {
  type: CalendarEventType;
  leadId: string;
  title: string;
  startsAt: string;
  endsAt: string;
  allDay: boolean;
  vehicle: string;
  /** Null keeps the salesperson of the lead. */
  ownerId: string | null;
}

/** Body of PATCH /calendar/events/:id: only what changes. */
export interface UpdateCalendarEventDto extends Partial<
  Omit<CreateCalendarEventDto, 'type' | 'leadId'>
> {
  status?: CalendarEventStatus;
  isDone?: boolean;
}

export interface UpdateCalendarEventArgs {
  id: string;
  body: UpdateCalendarEventDto;
}

/** An event with its place on the clock of the location. */
export interface CalendarItem extends CalendarEvent {
  day: string;
  /** Minutes since midnight of `day`; the end never passes midnight. */
  start: number;
  end: number;
  isPast: boolean;
}

/** One day of the calendar with everything on it. */
export interface CalendarDay {
  day: string;
  isToday: boolean;
  isClosed: boolean;
  holiday: string | undefined;
  allDay: CalendarItem[];
  timed: CalendarItem[];
}

export interface TimeSpan {
  start: number;
  end: number;
}

/** Where an event stands across the width of its day. */
export interface PlacedItem<T extends TimeSpan> {
  item: T;
  column: number;
  /** Columns it fills: free ones on its right are used too. */
  span: number;
  columns: number;
}

/** Events that did not fit side by side, behind one "+N more" chip in the last column. */
export interface HiddenItems<T extends TimeSpan> {
  start: number;
  column: number;
  columns: number;
  items: T[];
}

export interface DayLayout<T extends TimeSpan> {
  placed: PlacedItem<T>[];
  hidden: HiddenItems<T>[];
}

/** The hours the grid shows; `to` is not included. */
export interface HourRange {
  from: number;
  to: number;
}

export interface EventTypeConfig {
  label: string;
  /** Name in "My calendars". */
  plural: string;
  /** Filled box with a colored left edge. */
  box: string;
  /** White box with a dashed edge: not confirmed. */
  openBox: string;
  /** Square of the type in the popover, and the tick of its checkbox. */
  square: string;
  accent: string;
}

/** An open popover: what it shows, and the element it stands next to. */
export type OpenPanel =
  | { kind: 'event'; id: string; anchor: DOMRect }
  | { kind: 'day'; day: string; ids: string[]; anchor: DOMRect };

export type OpenEvent = (event: CalendarItem, anchor: HTMLElement) => void;
export type OpenMore = (day: string, events: CalendarItem[], anchor: HTMLElement) => void;

/** A form or question over the calendar. */
export type CalendarDialog =
  | { kind: 'create'; type: CalendarEventType }
  | { kind: 'edit' | 'reschedule'; event: CalendarItem }
  | { kind: 'delete'; event: CalendarItem };

export interface EventFormValues {
  leadId: string;
  title: string;
  day: string;
  time: string;
  duration: string;
  ownerId: string;
  vehicle: string;
}

/** A change of state under "More" in the popover. */
export interface StatusAction {
  label: string;
  status: CalendarEventStatus;
}
