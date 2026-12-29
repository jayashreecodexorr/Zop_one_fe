import type { CalendarEvent, CalendarEventStatus, CalendarEventType } from '@/modules/calendar';

/** An event with what only the server knows: where it is, and who from BDC works on it. */
export interface MockCalendarEvent extends CalendarEvent {
  locationId: string;
  bdcId: string | null;
}

/** One entry of a day: who it is with is filled in from the leads. */
export interface CalendarSeed {
  type: CalendarEventType;
  /** "10:30"; empty is a task without a time. */
  time: string;
  minutes: number;
  /** 0 to 2: whose lead it is (Devin, Laura, Vivek). */
  owner: number;
  /** A booking: its state while it is ahead. Default confirmed. */
  status?: CalendarEventStatus;
  /** A task: what to do, followed by the first name of the customer. */
  todo?: string;
}
