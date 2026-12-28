import { BY_LOCATION, baseApi } from '@/services/base-api';
import type { SalesHomeData, TeamHomeData } from './home.types';

/** Both follow the location of the switcher (?locationId) and refresh after lead changes. */
const homeApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getSalesHome: build.query<SalesHomeData, void>({
      extraOptions: BY_LOCATION,
      query: () => '/home/sales',
      providesTags: ['Home', 'LeadList', 'Deal', 'Task', 'Queue'],
    }),
    getTeamHome: build.query<TeamHomeData, void>({
      extraOptions: BY_LOCATION,
      query: () => '/home/team',
      providesTags: ['Home', 'LeadList', 'Deal', 'Task', 'Queue'],
    }),
  }),
});

export const { useGetSalesHomeQuery, useGetTeamHomeQuery } = homeApi;
