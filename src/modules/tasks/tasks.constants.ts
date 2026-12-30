import { ROUTES } from '@/shared/constants/routes.constants';
import type { DueOption, TaskGroup, TaskGroupConfig } from './tasks.types';

export const TASKS_TEXT = {
  TABS: 'Task views',
  MINE: 'My Tasks',
  TEAM: 'Team Tasks',
  TYPE: 'Type',
  ASSIGNED_TO: 'Assigned to',
  OWNER_OF_LEAD: 'Salesperson of the lead',
  DUE: 'Due date',
  WORK_QUEUE: 'Work My Queue',
  ADD: 'Add Task',
  COMPLETED: 'Completed this week',
  ON_TIME: 'On-time rate',
  NONE: 'Nothing here.',
  MARK_DONE: 'Mark as done',
  DONE_TITLE: 'Action done, next step?',
  DONE: 'Done:',
  ALL_DONE: 'Done',
  NO_RATE: '—',
  HINT: 'What is the next step with this customer?',
  NOTHING_NEXT: 'Nothing planned for now',
  SAVE: 'Save',
  SAVED: 'Task done.',
  ADD_TITLE: 'Add Task',
  CUSTOMER: 'Customer',
  CHOOSE_CUSTOMER: 'Choose a customer',
  ADDED: 'Task added.',
  REQUIRED: 'Choose a customer',
} as const;

/** On a lead every task is listed, the done ones last. */
export const LEAD_TASK_GROUPS: readonly TaskGroup[] = ['overdue', 'today', 'upcoming', 'done'];

export const TASK_GROUPS: Readonly<Record<TaskGroup, TaskGroupConfig>> = {
  overdue: { label: 'Overdue', tone: 'danger' },
  today: { label: 'Today', tone: 'primary' },
  upcoming: { label: 'Upcoming', tone: 'info' },
  done: { label: 'Done today', tone: 'success' },
};

export const GROUP_ORDER: readonly TaskGroup[] = ['overdue', 'today', 'upcoming', 'done'];

export const DUE_OPTIONS: readonly DueOption[] = [
  { value: 'overdue', label: 'Overdue' },
  { value: 'today', label: 'Today' },
  { value: 'upcoming', label: 'Upcoming' },
];

export const TASK_TABS = [
  { value: 'mine', label: TASKS_TEXT.MINE, href: ROUTES.TASKS },
  { value: 'team', label: TASKS_TEXT.TEAM, href: ROUTES.TASKS_TEAM },
] as const;
