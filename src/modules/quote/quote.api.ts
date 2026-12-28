import { baseApi } from '@/services/base-api';
import type { Quote, SaveQuoteArgs, SendQuoteArgs } from './quote.types';

const quoteUrl = (leadId: string): string => `/leads/${encodeURIComponent(leadId)}/quote`;

const quoteApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getQuote: build.query<Quote, string>({
      query: quoteUrl,
      providesTags: (_result, _error, leadId) => [{ type: 'Quote', id: leadId }],
    }),
    saveQuote: build.mutation<Quote, SaveQuoteArgs>({
      query: ({ lead_id: leadId, input }) => ({
        url: quoteUrl(leadId),
        method: 'PUT',
        body: input,
      }),
      invalidatesTags: (result, _error, { lead_id: leadId }) =>
        result ? [{ type: 'Quote', id: leadId }] : [],
    }),
    // A sent quote moves the lead to Numbers, so the boards load again
    sendQuote: build.mutation<Quote, SendQuoteArgs>({
      query: ({ lead_id: leadId, ...body }) => ({
        url: `${quoteUrl(leadId)}/send`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (result, _error, { lead_id: leadId }) =>
        result ? [{ type: 'Quote', id: leadId }, { type: 'Lead', id: leadId }, 'LeadList'] : [],
    }),
  }),
});

export const { useGetQuoteQuery, useSaveQuoteMutation, useSendQuoteMutation } = quoteApi;
