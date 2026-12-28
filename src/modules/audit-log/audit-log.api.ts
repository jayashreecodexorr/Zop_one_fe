import { baseApi } from '@/services/base-api';
import type { AuditArgs, AuditList } from './audit-log.types';

const auditApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getAuditLog: build.query<AuditList, AuditArgs>({
      query: (params) => ({ url: '/admin/audit-log', params }),
      providesTags: ['Audit'],
    }),
  }),
});

export const { useGetAuditLogQuery } = auditApi;
