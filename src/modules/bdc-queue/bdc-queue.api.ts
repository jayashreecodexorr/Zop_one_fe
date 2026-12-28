import { BY_LOCATION, baseApi } from '@/services/base-api';
import type { OutcomeArgs, QueueFilter, QueueList, ReassignArgs } from './bdc-queue.types';

const queueUrl = (leadId: string, path: string): string =>
  `/bdc-queue/${encodeURIComponent(leadId)}${path}`;

const bdcQueueApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getQueue: build.query<QueueList, QueueFilter>({
      extraOptions: BY_LOCATION,
      query: (filter) => ({ url: '/bdc-queue', params: { filter } }),
      providesTags: ['Queue', 'LeadList'],
    }),
    saveOutcome: build.mutation<null, OutcomeArgs>({
      query: ({ lead_id: leadId, outcome }) => ({
        url: queueUrl(leadId, '/outcome'),
        method: 'POST',
        body: { outcome },
      }),
      invalidatesTags: ['Queue', 'Home'],
    }),
    reassignQueueLead: build.mutation<null, ReassignArgs>({
      query: ({ lead_id: leadId, worker_id: workerId }) => ({
        url: queueUrl(leadId, '/reassign'),
        method: 'POST',
        body: { worker_id: workerId },
      }),
      invalidatesTags: ['Queue', 'LeadList', 'Home'],
    }),
  }),
});

export const { useGetQueueQuery, useSaveOutcomeMutation, useReassignQueueLeadMutation } =
  bdcQueueApi;
