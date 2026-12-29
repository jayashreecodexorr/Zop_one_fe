import type { NextActionDto, NextActionType } from '@/modules/leads';
import type { SelectOption, Tone } from '@/shared/types/common.types';
import type { UserSummary } from '@/shared/types/user.types';

export type TaskView = 'mine' | 'team';

export type TaskGroup = 'overdue' | 'today' | 'upcoming' | 'done';

/** A follow-up step with a customer: Call, Message, Email or Task. */
export interface Task {
  id: string;
  lead_id: string | null;
  customer: string;
  type: NextActionType;
  title: string;
  due_at: string;
  owner: UserSummary;
  /** Null while it is open. */
  done_at: string | null;
}

/** Types of the backend; the CRM shows them as Call, Message, Email or Task. */
export type TaskType =
  'call' | 'sms' | 'email' | 'follow_up' | 'collect_documents' | 'reschedule' | 'other';

/** A task as the backend sends it. */
export interface TaskItem {
  id: string;
  lead_id: string | null;
  customer: string;
  task_type: TaskType;
  title: string;
  due_at: string;
  assigned_to: string | null;
  assigned_to_name: string | null;
  completed_at: string | null;
}

/** A next step as the backend takes it. */
export interface TaskStepDto {
  task_type: TaskType;
  title: string;
  due_at: string;
}

/** Body of POST /tasks/:id/complete. */
export interface CompleteTaskBody {
  next: TaskStepDto | null;
}

/** Body of POST /tasks. */
export interface CreateTaskBody extends TaskStepDto {
  lead_id: string;
}

/** GET /tasks as the backend sends it. */
export interface TaskListItems extends Omit<TaskList, 'groups'> {
  groups: Record<TaskGroup, TaskItem[]>;
}

/** GET /tasks as the screens use it: open tasks by group, and the ones done today. */
export interface TaskList {
  groups: Record<TaskGroup, Task[]>;
  /** Open tasks; `team` is null without leads.viewAll. */
  tabs: Record<TaskView, number | null>;
  completed_this_week: number;
  /** Percent of tasks done before they were due, this week; null when none was done. */
  on_time_rate: number | null;
}

export interface TaskArgs {
  view: TaskView;
  type?: NextActionType;
  owner?: string;
  due?: Exclude<TaskGroup, 'done'>;
  /** Every task of this lead the user may see, done ones too; view is then ignored. */
  lead_id?: string;
}

/** What POST /tasks/:id/complete saves; `next` becomes a new task for the same customer. */
export interface CompleteTaskDto {
  next: NextActionDto | null;
}

export interface CompleteTaskArgs extends CompleteTaskDto {
  id: string;
}

/** What POST /tasks saves. */
export interface CreateTaskDto extends NextActionDto {
  lead_id: string;
}

export interface TaskGroupConfig {
  label: string;
  tone: Tone;
}

export interface TaskFilters {
  type?: NextActionType;
  owner?: string;
  due?: Exclude<TaskGroup, 'done'>;
}

export interface TasksPageProps {
  view: TaskView;
}

export interface TaskRowProps {
  task: Task;
  showOwner: boolean;
  onDone: (task: Task) => void;
}

export interface TaskGroupSectionProps {
  group: TaskGroup;
  /** In place of the label of the group. */
  label?: string | undefined;
  tasks: Task[] | undefined;
  showOwner: boolean;
  onDone: (task: Task) => void;
}

export interface TaskDoneDialogProps {
  task: Task;
  onClose: () => void;
}

export interface AddTaskDialogProps {
  /** Given on a lead's page: the customer is not asked. */
  leadId?: string;
  onClose: () => void;
}

export interface LeadTasksProps {
  leadId: string;
}

export type DueOption = SelectOption<Exclude<TaskGroup, 'done'>>;
