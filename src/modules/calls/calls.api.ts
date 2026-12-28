import { baseApi } from '@/services/base-api';
import type { CallFilter, CallList, CallLog, EndCallArgs, StartCallDto } from './calls.types';

const callsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getCalls: build.query<CallList, CallFilter>({
      query: (filter) => ({ url: '/calls', params: { filter } }),
      providesTags: ['Call'],
    }),
    startCall: build.mutation<CallLog, StartCallDto>({
      query: (body) => ({ url: '/calls', method: 'POST', body }),
      invalidatesTags: (result) => (result ? ['Call'] : []),
    }),
    endCall: build.mutation<CallLog, EndCallArgs>({
      query: ({ id, ...body }) => ({
        url: `/calls/${encodeURIComponent(id)}/end`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (result) => (result ? ['Call', 'Queue'] : []),
    }),
  }),
});

export const { useGetCallsQuery, useStartCallMutation, useEndCallMutation } = callsApi;
