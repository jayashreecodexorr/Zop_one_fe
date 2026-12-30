import { BY_LOCATION, baseApi } from '@/services/base-api';
import type {
  CompleteTaskArgs,
  CreateTaskDto,
  Task,
  TaskArgs,
  TaskItem,
  TaskList,
  TaskListItems,
} from './tasks.types';
import { toTask, toTaskList, toTaskStep } from './tasks.utils';

/** A task is also the next action, a count and a log entry of its lead. */
const changedBy = (task: Task | undefined) =>
  task
    ? [
        'Task' as const,
        'LeadList' as const,
        'Home' as const,
        ...(task.lead_id ? [{ type: 'Lead' as const, id: task.lead_id }] : []),
      ]
    : [];

const tasksApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getTasks: build.query<TaskList, TaskArgs>({
      extraOptions: BY_LOCATION,
      query: ({ type, owner, ...params }) => ({
        url: '/tasks',
        params: { ...params, task_type: type, assigned_to: owner },
      }),
      transformResponse: (list: TaskListItems) => toTaskList(list),
      providesTags: ['Task', 'LeadList'],
    }),
    /** Done: the next step, if any, becomes the customer's next task and next action. */
    completeTask: build.mutation<Task, CompleteTaskArgs>({
      query: ({ id, next }) => ({
        url: `/tasks/${encodeURIComponent(id)}/complete`,
        method: 'POST',
        body: { next: next && toTaskStep(next) },
      }),
      transformResponse: (item: TaskItem) => toTask(item),
      invalidatesTags: changedBy,
    }),
    createTask: build.mutation<Task, CreateTaskDto>({
      query: ({ lead_id: leadId, assigned_to: assignedTo, ...step }) => ({
        url: '/tasks',
        method: 'POST',
        body: {
          lead_id: leadId,
          ...toTaskStep(step),
          ...(assignedTo && { assigned_to: assignedTo }),
        },
      }),
      transformResponse: (item: TaskItem) => toTask(item),
      invalidatesTags: changedBy,
    }),
  }),
});

export const { useGetTasksQuery, useCompleteTaskMutation, useCreateTaskMutation } = tasksApi;
