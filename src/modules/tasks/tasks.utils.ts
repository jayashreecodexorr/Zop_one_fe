import { toUtc } from '../leads/lead-times.utils';
import type { NextActionDto, NextActionType } from '../leads/leads.types';
import type { Task, TaskItem, TaskList, TaskListItems, TaskStepDto, TaskType } from './tasks.types';

const UNASSIGNED = 'Unassigned';

/** The type a next step is saved as. */
export const TASK_TYPE_OF: Readonly<Record<NextActionType, TaskType>> = {
  call: 'call',
  message: 'sms',
  email: 'email',
  task: 'follow_up',
};

/** Every type of the backend that is not a call, message or email shows as a task. */
export const actionOf = (type: TaskType): NextActionType => {
  if (type === 'sms') return 'message';
  return type === 'call' || type === 'email' ? type : 'task';
};

export const toTask = (item: TaskItem): Task => ({
  id: item.id,
  lead_id: item.lead_id,
  customer: item.customer,
  type: actionOf(item.task_type),
  title: item.title,
  due_at: item.due_at,
  owner: { id: item.assigned_to ?? '', name: item.assigned_to_name ?? UNASSIGNED, title: '' },
  done_at: item.completed_at,
});

export const toTaskList = ({ groups, ...rest }: TaskListItems): TaskList => ({
  ...rest,
  groups: {
    overdue: groups.overdue.map(toTask),
    today: groups.today.map(toTask),
    upcoming: groups.upcoming.map(toTask),
    done: groups.done.map(toTask),
  },
});

/** A next step of the form as the backend takes it, its time with a time zone. */
export const toTaskStep = ({ type, title, due_at: dueAt }: NextActionDto): TaskStepDto => ({
  task_type: TASK_TYPE_OF[type],
  title,
  due_at: toUtc(dueAt),
});
