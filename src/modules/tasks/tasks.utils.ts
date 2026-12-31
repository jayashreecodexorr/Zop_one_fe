import { toUtc } from '../leads/lead-times.utils';
import { dayAt } from '../../shared/utils/format-date';
import type { NextActionType } from '../leads/leads.types';
import type {
  Task,
  TaskItem,
  TaskList,
  TaskListItems,
  TaskStepDto,
  TaskType,
  TaskValues,
} from './tasks.types';

const NEXT_DAY_HOUR = 10;
const UNASSIGNED = 'Unassigned';

/** The type a next action of a lead is saved as. */
export const TASK_TYPE_OF: Readonly<Record<NextActionType, TaskType>> = {
  call: 'call',
  message: 'sms',
  email: 'email',
  task: 'follow_up',
};

/** Every type that is not a call, message or email has the icon of a task. */
export const actionOf = (type: TaskType): NextActionType => {
  if (type === 'sms') return 'message';
  return type === 'call' || type === 'email' ? type : 'task';
};

export const toTask = (item: TaskItem): Task => ({
  id: item.id,
  lead_id: item.lead_id,
  customer: item.customer,
  type: actionOf(item.task_type),
  task_type: item.task_type,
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
export const toTaskStep = ({
  task_type: type,
  title,
  due_at: dueAt,
}: TaskStepDto): TaskStepDto => ({
  task_type: type,
  title: title.trim(),
  due_at: toUtc(dueAt),
});

/** A new task starts as a call the next day at 10 AM. */
export const newTask = (): TaskValues => ({
  task_type: 'call',
  title: '',
  due_at: dayAt(1, NEXT_DAY_HOUR),
  assigned_to: '',
});
