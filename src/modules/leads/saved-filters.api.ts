import { baseApi } from '@/services/base-api';
import type { SavedFilter } from './saved-filters.types';

const leadFiltersApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getLeadFilters: build.query<SavedFilter[], void>({
      query: () => ({ url: '/saved-filters', params: { list: 'leads' } }),
      providesTags: ['SavedFilter'],
    }),
  }),
});

export const { useGetLeadFiltersQuery } = leadFiltersApi;
