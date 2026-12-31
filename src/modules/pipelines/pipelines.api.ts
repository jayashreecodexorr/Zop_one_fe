import { baseApi } from '@/services/base-api';
import type {
  DeletePipelineArgs,
  Pipeline,
  PipelineModule,
  SavePipelineDto,
  UpdatePipelineArgs,
} from './pipelines.types';

const pipelineUrl = (id: string): string => `/pipelines/${encodeURIComponent(id)}`;

const pipelinesApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getPipelines: build.query<Pipeline[], PipelineModule>({
      query: (module) => ({ url: '/pipelines', params: { module } }),
      // The number of leads changes with every lead
      providesTags: ['Pipeline', 'LeadList'],
    }),
    createPipeline: build.mutation<Pipeline, SavePipelineDto>({
      query: (body) => ({ url: '/pipelines', method: 'POST', body }),
      invalidatesTags: (result) => (result ? ['Pipeline'] : []),
    }),
    /** The stages show on every lead, so the leads load again too. */
    updatePipeline: build.mutation<Pipeline, UpdatePipelineArgs>({
      query: ({ id, ...body }) => ({ url: pipelineUrl(id), method: 'PATCH', body }),
      invalidatesTags: (result) => (result ? ['Pipeline', 'Lead', 'LeadList'] : []),
    }),
    deletePipeline: build.mutation<null, DeletePipelineArgs>({
      query: ({ id, ...body }) => ({ url: pipelineUrl(id), method: 'DELETE', body }),
      invalidatesTags: (_result, error) => (error ? [] : ['Pipeline', 'Lead', 'LeadList']),
    }),
  }),
});

export const {
  useGetPipelinesQuery,
  useCreatePipelineMutation,
  useUpdatePipelineMutation,
  useDeletePipelineMutation,
} = pipelinesApi;
