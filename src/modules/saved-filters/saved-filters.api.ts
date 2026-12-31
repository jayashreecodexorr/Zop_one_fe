import { baseApi } from '@/services/base-api';
import type {
  CreateSavedFilterArgs,
  SavedFilterBase,
  UpdateSavedFilterArgs,
} from './saved-filters.types';

const filterUrl = (id: string): string => `/saved-filters/${encodeURIComponent(id)}`;

/** Changes of saved filters; each list loads its own (`GET /saved-filters?list=`). */
const savedFiltersApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    createSavedFilter: build.mutation<SavedFilterBase, CreateSavedFilterArgs>({
      query: ({ view, ...body }) => ({
        url: '/saved-filters',
        method: 'POST',
        body: { ...view, ...body },
      }),
      invalidatesTags: (result) => (result ? ['SavedFilter'] : []),
    }),
    updateSavedFilter: build.mutation<SavedFilterBase, UpdateSavedFilterArgs>({
      query: ({ id, view, ...body }) => ({
        url: filterUrl(id),
        method: 'PATCH',
        body: { ...view, ...body },
      }),
      invalidatesTags: (result) => (result ? ['SavedFilter'] : []),
    }),
    deleteSavedFilter: build.mutation<null, string>({
      query: (id) => ({ url: filterUrl(id), method: 'DELETE' }),
      invalidatesTags: (_result, error) => (error ? [] : ['SavedFilter']),
    }),
  }),
});

export const {
  useCreateSavedFilterMutation,
  useUpdateSavedFilterMutation,
  useDeleteSavedFilterMutation,
} = savedFiltersApi;
