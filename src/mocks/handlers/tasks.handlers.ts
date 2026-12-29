import { http } from 'msw';
import { logLead } from '../data/lead-activity.data';
import { hasPermission } from '@/modules/auth';
import { toLocal, type NextActionDto } from '@/modules/leads';
import {
  actionOf,
  TASK_TYPE_OF,
  type CompleteTaskBody,
  type CreateTaskBody,
  type Task,
  type TaskItem,
  type TaskStepDto,
  type TaskView,
} from '@/modules/tasks';
import { localDateTime } from '@/shared/utils/format-date';
import { LEADS } from '../data/leads.data';
import { locationIdsInView } from '../data/scope.data';
import { nextTaskId, TASK_STATS, TASKS } from '../data/tasks.data';
import { crmUserOf } from '../data/users.data';
import { apiUrl, created, failure, notFound, success, TODAY_DATE } from '../mock-utils';
import type { IdParams, MockTask, TaskStat } from '../mocks.types';

const ON_TIME_DEFAULT = 80;

const groupOf = (task: Task): 'overdue' | 'today' | 'upcoming' | 'done' => {
  if (task.done_at) return 'done';
  const day = task.due_at.slice(0, 10);
  if (day < TODAY_DATE) return 'overdue';
  return day === TODAY_DATE ? 'today' : 'upcoming';
};

/** Open tasks of the user, or of the chosen locations for "team". */
const tasksInView = (request: Request, view: TaskView): MockTask[] => {
  const user = crmUserOf(request);
  const locationIds = locationIdsInView(request);
  return TASKS.filter(
    (task) =>
      locationIds.includes(task.location_id) && (view === 'team' || task.owner.id === user.id),
  );
};

/** A task as the backend sends it. */
const itemOf = ({ type, owner, done_at: doneAt, ...task }: MockTask): TaskItem => ({
  id: task.id,
  lead_id: task.lead_id,
  customer: task.customer,
  task_type: TASK_TYPE_OF[type],
  title: task.title,
  due_at: task.due_at,
  assigned_to: owner.id,
  assigned_to_name: owner.name,
  completed_at: doneAt,
});

const stepOf = ({ task_type: type, title, due_at: dueAt }: TaskStepDto): NextActionDto => ({
  type: actionOf(type),
  title,
  due_at: toLocal(dueAt),
});

const byDue = (a: Task, b: Task): number => a.due_at.localeCompare(b.due_at);

export const tasksHandlers = [
  http.get<never>(apiUrl('/tasks'), ({ request }) => {
    const user = crmUserOf(request);
    const params = new URL(request.url).searchParams;
    const canViewTeam = hasPermission(user, 'leads.viewAll');
    const leadId = params.get('lead_id');
    if (leadId) {
      // Every task of the lead, whoever owns it
      const ofLead = tasksInView(request, 'team').filter((task) => task.lead_id === leadId);
      const inGroup = (key: string) =>
        ofLead
          .filter((task) => groupOf(task) === key)
          .sort(byDue)
          .map(itemOf);
      return success({
        groups: {
          overdue: inGroup('overdue'),
          today: inGroup('today'),
          upcoming: inGroup('upcoming'),
          done: inGroup('done'),
        },
        tabs: { mine: 0, team: null },
        completed_this_week: 0,
        on_time_rate: 0,
      });
    }
    const view: TaskView = params.get('view') === 'team' ? 'team' : 'mine';
    if (view === 'team' && !canViewTeam) return failure('FORBIDDEN');
    const [type, owner, due] = ['task_type', 'assigned_to', 'due'].map((key) => params.get(key));
    const tasks = tasksInView(request, view);
    const shown = tasks.filter(
      (task) =>
        (!type || TASK_TYPE_OF[task.type] === type) &&
        (!owner || task.owner.id === owner) &&
        (!due || groupOf(task) === due || groupOf(task) === 'done'),
    );
    const done = shown.filter(
      (task) => groupOf(task) === 'done' && task.done_at?.startsWith(TODAY_DATE),
    );
    const open = (key: string) =>
      shown
        .filter((task) => groupOf(task) === key)
        .sort(byDue)
        .map(itemOf);
    const ids = view === 'team' ? Object.keys(TASK_STATS) : [user.id];
    const stats: TaskStat[] = ids.map((id) => TASK_STATS[id] ?? [0, ON_TIME_DEFAULT]);
    return success({
      groups: {
        overdue: open('overdue'),
        today: open('today'),
        upcoming: open('upcoming'),
        done: done.map(itemOf),
      },
      tabs: {
        mine: tasksInView(request, 'mine').filter((task) => !task.done_at).length,
        team: canViewTeam
          ? tasksInView(request, 'team').filter((task) => !task.done_at).length
          : null,
      },
      completed_this_week: stats.reduce((sum, [completed]) => sum + completed, 0),
      on_time_rate: Math.round(stats.reduce((sum, [, rate]) => sum + rate, 0) / stats.length),
    });
  }),
  http.post<IdParams, CompleteTaskBody>(
    apiUrl('/tasks/:id/complete'),
    async ({ params, request }) => {
      const { next: step } = await request.json();
      const next = step && stepOf(step);
      const task = TASKS.find((item) => item.id === params.id);
      if (!task) return notFound();
      if (task.done_at) return failure('INVALID_STATE', 'The task is already done');
      task.done_at = localDateTime(new Date());
      const lead = LEADS.find((item) => item.id === task.lead_id);
      if (next) {
        TASKS.push({ ...task, ...next, id: nextTaskId(), done_at: null });
      }
      // The next step is also the next action of the lead
      if (lead) lead.next_action = next && { ...next, is_overdue: false, for_appointment: false };
      logLead(task.lead_id, request, 'task_done', task.title);
      if (next) logLead(task.lead_id, request, 'task_added', next.title);
      return success(itemOf(task), 'Task done');
    },
  ),
  http.post<never, CreateTaskBody>(apiUrl('/tasks'), async ({ request }) => {
    const { lead_id: leadId, ...body } = await request.json();
    const step = stepOf(body);
    const lead = LEADS.find((item) => item.id === leadId);
    const user = crmUserOf(request);
    if (!lead || !step.title.trim()) return failure('VALIDATION_FAILED');
    const task: MockTask = {
      ...step,
      id: nextTaskId(),
      lead_id: leadId,
      customer: lead.name,
      owner: lead.owner ?? { id: user.id, name: user.name, title: user.role_name },
      done_at: null,
      location_id: lead.store_id,
    };
    TASKS.push(task);
    logLead(leadId, request, 'task_added', task.title);
    return created(itemOf(task), 'Task added');
  }),
];
