import { baseApi } from '@/services/base-api';
import type {
  CreatedSite,
  CreateSiteDto,
  FormRequestArgs,
  FormRequestDetail,
  FormRequestList,
  SiteList,
  SiteListArgs,
  TestLeadResult,
  WebsiteSite,
} from './website-forms.types';

const ROOT = '/integrations/website-forms';
const BASE = `${ROOT}/sites`;
/** A new or revoked website can change whether Website forms is connected. */
const CHANGED = ['Website', 'Integration'] as const;

const websiteFormsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getSites: build.query<SiteList, SiteListArgs>({
      query: (params) => ({ url: BASE, params }),
      providesTags: ['Website'],
    }),
    createSite: build.mutation<CreatedSite, CreateSiteDto>({
      query: (body) => ({ url: BASE, method: 'POST', body }),
      invalidatesTags: (result) => (result ? [...CHANGED] : []),
    }),
    /** Sends a sample lead through the website's key, to check the setup. */
    sendTestLead: build.mutation<TestLeadResult, string>({
      query: (id) => ({ url: `${BASE}/${id}/test`, method: 'POST' }),
      invalidatesTags: (result) => (result ? ['Website', 'WebsiteRequest', 'LeadList'] : []),
    }),
    revokeSite: build.mutation<WebsiteSite, string>({
      query: (id) => ({ url: `${BASE}/${id}/revoke`, method: 'POST' }),
      invalidatesTags: (result) => (result ? [...CHANGED] : []),
    }),
    getFormRequests: build.query<FormRequestList, FormRequestArgs>({
      query: (params) => ({ url: `${ROOT}/requests`, params }),
      providesTags: ['WebsiteRequest'],
    }),
    getFormRequest: build.query<FormRequestDetail, string>({
      query: (id) => `${ROOT}/requests/${id}`,
    }),
  }),
});

export const {
  useGetSitesQuery,
  useCreateSiteMutation,
  useSendTestLeadMutation,
  useRevokeSiteMutation,
  useGetFormRequestsQuery,
  useGetFormRequestQuery,
} = websiteFormsApi;
