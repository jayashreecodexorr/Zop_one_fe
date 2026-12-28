import { baseApi } from '@/services/base-api';
import type { SearchArgs, SearchResult } from './search.types';

const searchApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    search: build.query<SearchResult[], SearchArgs>({
      query: (params) => ({ url: '/search', params }),
    }),
  }),
});

export const { useSearchQuery } = searchApi;
