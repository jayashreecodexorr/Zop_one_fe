import { BY_LOCATION, baseApi } from '@/services/base-api';
import type { Report, ReportArgs } from './reports.types';

const reportsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // Sold comes from the deals and the target from Settings, so both reload them
    getReport: build.query<Report, ReportArgs>({
      extraOptions: BY_LOCATION,
      query: (params) => ({ url: '/reports', params }),
      providesTags: ['Report', 'Deal'],
    }),
  }),
});

export const { useGetReportQuery } = reportsApi;
