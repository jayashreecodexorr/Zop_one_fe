import { baseApi } from '@/services/base-api';
import type {
  ApplicantArgs,
  CreditApplication,
  CreditArgs,
  DocumentArgs,
  FinanceNoteArgs,
  Lender,
  LenderDto,
  RevealArgs,
  RevealedValue,
  UpdateCreditArgs,
  UploadCreditArgs,
} from './credit.types';

const creditUrl = (leadId: string): string =>
  `/leads/${encodeURIComponent(leadId)}/credit-application`;

/** The application, and the lead with its activity. */
const tagOf = (leadId: string) => [
  { type: 'Credit' as const, id: leadId },
  { type: 'Lead' as const, id: leadId },
];

/** Every change answers with the whole application, so the cache takes it without a reload. */
const creditApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getCreditApplication: build.query<CreditApplication | null, string>({
      query: creditUrl,
      providesTags: (_result, _error, leadId) => [{ type: 'Credit', id: leadId }],
    }),
    getLenders: build.query<Lender[], void>({
      query: () => '/lenders',
      providesTags: ['Lender'],
    }),
    addLender: build.mutation<Lender, LenderDto>({
      query: (body) => ({ url: '/lenders', method: 'POST', body }),
      invalidatesTags: (result) => (result ? ['Lender'] : []),
    }),
    startCreditApplication: build.mutation<CreditApplication, CreditArgs>({
      query: ({ lead_id: leadId }) => ({ url: creditUrl(leadId), method: 'POST' }),
      invalidatesTags: (result, _error, { lead_id: leadId }) => (result ? tagOf(leadId) : []),
    }),
    updateCreditApplication: build.mutation<CreditApplication, UpdateCreditArgs>({
      query: ({ lead_id: leadId, body }) => ({ url: creditUrl(leadId), method: 'PATCH', body }),
      invalidatesTags: (result, _error, { lead_id: leadId }) => (result ? tagOf(leadId) : []),
    }),
    saveApplicant: build.mutation<CreditApplication, ApplicantArgs>({
      query: ({ lead_id: leadId, applicant_id: applicantId, body }) => ({
        url: `${creditUrl(leadId)}/applicants${applicantId ? `/${encodeURIComponent(applicantId)}` : ''}`,
        method: applicantId ? 'PATCH' : 'POST',
        body,
      }),
      invalidatesTags: (result, _error, { lead_id: leadId }) => (result ? tagOf(leadId) : []),
    }),
    revealSensitive: build.mutation<RevealedValue, RevealArgs>({
      query: ({ lead_id: leadId, applicant_id: applicantId, field }) => ({
        url: `${creditUrl(leadId)}/applicants/${encodeURIComponent(applicantId)}/reveal`,
        method: 'POST',
        body: { field },
      }),
    }),
    uploadCreditDocument: build.mutation<CreditApplication, UploadCreditArgs>({
      query: ({
        lead_id: leadId,
        applicant_id: applicantId,
        category,
        file,
        previous_file_id: previousId,
      }) => {
        const body = new FormData();
        body.append('applicant_id', applicantId);
        body.append('category', category);
        if (previousId) body.append('previous_file_id', previousId);
        body.append('file', file);
        return { url: `${creditUrl(leadId)}/documents`, method: 'POST', body };
      },
      invalidatesTags: (result, _error, { lead_id: leadId }) => (result ? tagOf(leadId) : []),
    }),
    deleteCreditDocument: build.mutation<CreditApplication, DocumentArgs>({
      query: ({ lead_id: leadId, document_id: documentId }) => ({
        url: `${creditUrl(leadId)}/documents/${encodeURIComponent(documentId)}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, _error, { lead_id: leadId }) => (result ? tagOf(leadId) : []),
    }),
    addFinanceNote: build.mutation<CreditApplication, FinanceNoteArgs>({
      query: ({ lead_id: leadId, body }) => ({
        url: `${creditUrl(leadId)}/notes`,
        method: 'POST',
        body: { body },
      }),
      invalidatesTags: (result, _error, { lead_id: leadId }) => (result ? tagOf(leadId) : []),
    }),
  }),
});

export const {
  useGetCreditApplicationQuery,
  useGetLendersQuery,
  useAddLenderMutation,
  useStartCreditApplicationMutation,
  useUpdateCreditApplicationMutation,
  useSaveApplicantMutation,
  useRevealSensitiveMutation,
  useUploadCreditDocumentMutation,
  useDeleteCreditDocumentMutation,
  useAddFinanceNoteMutation,
} = creditApi;
