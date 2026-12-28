import type { Appointment } from '@/modules/appointments';
import type { Task } from '@/modules/tasks';
import type { UserSummary } from '@/shared/types/user.types';

export type CalendarMode = 'day' | 'week' | 'month';

/** What a calendar of "My calendars" shows; a test drive is an appointment with its own colour. */
export type CalendarKind = 'appointment' | 'test_drive' | 'task';

/** First and last day, both included. */
export interface DayRange {
  from: string;
  to: string;
}

export type CreateChoice = 'appointment' | 'task';

interface EventBase {
  id: string;
  title: string;
  /** Local time, for example 2026-12-24T11:00. */
  starts_at: string;
  minutes: number;
  isDone: boolean;
}

/** One entry on the calendar: an appointment (or test drive) or a task. */
export type CalendarEvent =
  | (EventBase & { kind: 'appointment' | 'test_drive'; appointment: Appointment })
  | (EventBase & { kind: 'task'; task: Task });

/** An event on the day grid and its column, when events overlap. */
export interface PlacedEvent {
  event: CalendarEvent;
  column: number;
  columns: number;
  /** Events that overlap one another share a group. */
  group: number;
}

export interface CalendarKindConfig {
  label: string;
  /** Classes of the coloured box and of the checkbox. */
  color: string;
  accent: string;
}

export interface CalendarHeaderProps {
  mode: CalendarMode;
  onModeChange: (mode: CalendarMode) => void;
  day: string;
  onDayChange: (day: string) => void;
  search: string;
  onSearchChange: (search: string) => void;
}

export interface CalendarSideProps {
  day: string;
  onDayChange: (day: string) => void;
  shown: readonly CalendarKind[];
  onShownChange: (shown: CalendarKind[]) => void;
  /** Salespeople to pick from; empty hides the picker. */
  people: UserSummary[];
  owner: string | undefined;
  onOwnerChange: (owner: string | undefined) => void;
  onCreate: (choice: CreateChoice) => void;
}

export interface MiniMonthProps {
  day: string;
  onPick: (day: string) => void;
}

export interface TimeGridProps {
  days: string[];
  events: CalendarEvent[];
  onOpen: (event: CalendarEvent) => void;
  /** Opens the day, from "+N" where too many entries overlap. */
  onPickDay: (day: string) => void;
}

export interface MonthGridProps {
  day: string;
  events: CalendarEvent[];
  onOpen: (event: CalendarEvent) => void;
  /** Opens the day, for example from "+2 more". */
  onPickDay: (day: string) => void;
}

export interface EventChipProps {
  event: CalendarEvent;
  onOpen: (event: CalendarEvent) => void;
  /** On the day grid: a box with its time; else one line of the month. */
  isBlock?: boolean;
}

export interface TaskCardProps {
  task: Task;
  onClose: () => void;
}

export interface DayColumnProps {
  day: string;
  events: CalendarEvent[];
  /** Week view caps the entries side by side; day view shows them all. */
  isWeek: boolean;
  /** The time now (local), for the red line; null on other days. */
  now: string | null;
  onOpen: (event: CalendarEvent) => void;
  onPickDay: (day: string) => void;
}
