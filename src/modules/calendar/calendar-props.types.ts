import type { ReactNode } from 'react';
import type { ZonedTime } from '@/shared/types/common.types';
import type {
  CalendarDay,
  CalendarDialog,
  CalendarEventType,
  CalendarItem,
  CalendarSettings,
  CalendarView,
  HourRange,
  OpenEvent,
  OpenMore,
  PlacedItem,
} from './calendar.types';

/** What opening things on the calendar does; every view gets the same two. */
export interface OpenHandlers {
  onOpen: OpenEvent;
  onMore: OpenMore;
}

export interface CalendarToolbarProps {
  view: CalendarView;
  onViewChange: (view: CalendarView) => void;
  day: string;
  /** Undefined goes back to today. */
  onDayChange: (day: string | undefined) => void;
}

export interface CalendarSidebarProps {
  view: CalendarView;
  day: string;
  today: string;
  onDayPick: (day: string) => void;
  types: readonly CalendarEventType[];
  hidden: readonly CalendarEventType[];
  onHiddenChange: (hidden: CalendarEventType[]) => void;
  /** Undefined hides the button, for a user who may not book. */
  onCreate: ((type: CalendarEventType) => void) | undefined;
}

export interface CreateMenuProps {
  types: readonly CalendarEventType[];
  onCreate: (type: CalendarEventType) => void;
}

export interface MiniMonthProps {
  day: string;
  today: string;
  /** The days in grey: the week shown, or the one day of the day view. */
  selected: readonly string[];
  onPick: (day: string) => void;
}

export interface WeekGridProps extends OpenHandlers {
  days: readonly CalendarDay[];
  nowMinutes: number;
  isLoading: boolean;
}

export interface AllDayRowProps extends OpenHandlers {
  days: readonly CalendarDay[];
}

export interface DayColumnProps extends OpenHandlers {
  day: CalendarDay;
  hours: HourRange;
  nowMinutes: number;
  /** Grey blocks while the events of these days are loading. */
  isLoading: boolean;
}

export interface NowIndicatorProps {
  /** Pixels from the top of the grid. */
  top: number;
}

export interface MonthGridProps extends OpenHandlers {
  days: readonly CalendarDay[];
  /** A day of the month shown; the others are grey. */
  day: string;
  isLoading: boolean;
  onDayPick: (day: string) => void;
}

export interface ScheduleListProps {
  days: readonly CalendarDay[];
  isLoading: boolean;
  onOpen: OpenEvent;
}

export interface EventBlockProps {
  placed: PlacedItem<CalendarItem>;
  /** The first hour of the grid. */
  fromHour: number;
  onOpen: OpenEvent;
}

export interface EventChipProps {
  event: CalendarItem;
  onOpen: OpenEvent;
}

export interface TaskTickProps {
  event: CalendarItem;
}

export interface AnchoredPanelProps {
  label: string;
  anchor: DOMRect;
  onClose: () => void;
  children: ReactNode;
}

export interface EventPopoverProps {
  event: CalendarItem;
  anchor: DOMRect;
  onClose: () => void;
  onDialog: (dialog: CalendarDialog) => void;
}

export interface MorePopoverProps {
  day: string;
  events: readonly CalendarItem[];
  anchor: DOMRect;
  onOpen: OpenEvent;
  onClose: () => void;
}

export interface EmptyNoticeProps {
  text: string;
  /** Undefined hides the "+ Create" link. */
  onCreate: (() => void) | undefined;
}

export interface CalendarBodyProps {
  settings: CalendarSettings;
}

export interface EventFormDialogProps {
  dialog: Exclude<CalendarDialog, { kind: 'delete' }>;
  settings: CalendarSettings;
  /** The day a new event starts on. */
  day: string;
  now: ZonedTime;
  onClose: () => void;
}

export interface DeleteEventDialogProps {
  event: CalendarItem;
  onClose: () => void;
}

export interface CalendarContentProps extends OpenHandlers {
  view: CalendarView;
  day: string;
  days: readonly CalendarDay[];
  nowMinutes: number;
  isLoading: boolean;
  /** Shown over the grid when nothing is on it. */
  emptyText: string | undefined;
  error: string | undefined;
  onRetry: () => void;
  onDayPick: (day: string) => void;
  /** Undefined hides the "+ Create" link of the empty text. */
  onCreate: (() => void) | undefined;
}
