import { baseApi } from '@/services/base-api';
import type {
  QuoteStatusArgs,
  QuoteVersion,
  TaxProfile,
  TaxProfileDto,
  UpdateQuoteArgs,
} from './quote.types';

const worksheetsUrl = (vehicleId: string): string =>
  `/vehicle-interests/${encodeURIComponent(vehicleId)}/worksheets`;
const versionUrl = (id: string): string => `/worksheet-versions/${encodeURIComponent(id)}`;
/** The Vehicles tab shows the versions, the lead its activity and journey. */
const CHANGED = ['Quote', 'VehicleInterest', 'Lead', 'LeadList'] as const;

const quoteApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getQuotes: build.query<QuoteVersion[], string>({
      query: worksheetsUrl,
      providesTags: ['Quote'],
    }),
    /** Version 1; the price and the purchase type come from the vehicle and the lead. */
    startQuote: build.mutation<QuoteVersion[], string>({
      query: (vehicleId) => ({ url: worksheetsUrl(vehicleId), method: 'POST', body: {} }),
      invalidatesTags: (result) => (result ? CHANGED : []),
    }),
    /** A new draft copied from the latest version. */
    reviseQuote: build.mutation<QuoteVersion[], string>({
      query: (worksheetId) => ({
        url: `/worksheets/${encodeURIComponent(worksheetId)}/versions`,
        method: 'POST',
        body: {},
      }),
      invalidatesTags: (result) => (result ? CHANGED : []),
    }),
    updateQuote: build.mutation<QuoteVersion, UpdateQuoteArgs>({
      query: ({ id, body }) => ({ url: versionUrl(id), method: 'PATCH', body }),
      // The new totals show at once, before the list has loaded again
      onQueryStarted: async (_args, { dispatch, queryFulfilled }) => {
        const saved = await queryFulfilled.catch(() => undefined);
        if (!saved) return;
        dispatch(
          quoteApi.util.updateQueryData('getQuotes', saved.data.vehicle_interest_id, (versions) =>
            versions.map((version) => (version.id === saved.data.id ? saved.data : version)),
          ),
        );
      },
      invalidatesTags: (result) => (result ? CHANGED : []),
    }),
    setQuoteStatus: build.mutation<QuoteVersion, QuoteStatusArgs>({
      query: ({ id, ...body }) => ({ url: `${versionUrl(id)}/status`, method: 'POST', body }),
      invalidatesTags: (result) => (result ? CHANGED : []),
    }),
    getTaxProfiles: build.query<TaxProfile[], void>({
      query: () => '/tax-profiles',
      providesTags: ['TaxProfile'],
    }),
    addTaxProfile: build.mutation<TaxProfile, TaxProfileDto>({
      query: (body) => ({ url: '/tax-profiles', method: 'POST', body }),
      invalidatesTags: (result) => (result ? ['TaxProfile'] : []),
    }),
  }),
});

export const {
  useGetQuotesQuery,
  useStartQuoteMutation,
  useReviseQuoteMutation,
  useUpdateQuoteMutation,
  useSetQuoteStatusMutation,
  useGetTaxProfilesQuery,
  useAddTaxProfileMutation,
} = quoteApi;
