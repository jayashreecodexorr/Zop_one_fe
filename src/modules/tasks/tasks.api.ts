import { BY_LOCATION, baseApi } from '@/services/base-api';
import type { CompleteTaskArgs, CreateTaskDto, Task, TaskArgs, TaskList } from './tasks.types';

const tasksApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getTasks: build.query<TaskList, TaskArgs>({
      extraOptions: BY_LOCATION,
      query: (params) => ({ url: '/tasks', params }),
      providesTags: ['Task', 'LeadList'],
    }),
    /** Done: the next step, if any, becomes the customer's next task and next action. */
    completeTask: build.mutation<Task, CompleteTaskArgs>({
      query: ({ id, next }) => ({
        url: `/tasks/${encodeURIComponent(id)}/complete`,
        method: 'POST',
        body: { next },
      }),
      invalidatesTags: (result) => (result ? ['Task', 'LeadList', 'Home'] : []),
    }),
    createTask: build.mutation<Task, CreateTaskDto>({
      query: (body) => ({ url: '/tasks', method: 'POST', body }),
      invalidatesTags: (result) => (result ? ['Task', 'LeadList', 'Home'] : []),
    }),
  }),
});

export const { useGetTasksQuery, useCompleteTaskMutation, useCreateTaskMutation } = tasksApi;
