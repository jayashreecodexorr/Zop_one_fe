import { baseApi } from '@/services/base-api';
import type {
  Appraisal,
  AppraisalDocumentArgs,
  AppraisalFileArgs,
  AppraisalNoteArgs,
  CreateAppraisalArgs,
  OfferArgs,
  UpdateAppraisalArgs,
} from './appraisals.types';

const appraisalUrl = (id: string): string => `/appraisals/${encodeURIComponent(id)}`;
const fileBody = (file: File): FormData => {
  const body = new FormData();
  body.append('file', file);
  return body;
};

/** Every change answers with the whole appraisal; the lead's list reloads. */
const appraisalsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getAppraisals: build.query<Appraisal[], string>({
      query: (leadId) => `/leads/${encodeURIComponent(leadId)}/appraisals`,
      providesTags: ['Appraisal'],
    }),
    createAppraisal: build.mutation<Appraisal, CreateAppraisalArgs>({
      query: ({ lead_id: leadId, body }) => ({
        url: `/leads/${encodeURIComponent(leadId)}/appraisals`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (result) => (result ? ['Appraisal'] : []),
    }),
    updateAppraisal: build.mutation<Appraisal, UpdateAppraisalArgs>({
      query: ({ id, body }) => ({ url: appraisalUrl(id), method: 'PATCH', body }),
      invalidatesTags: (result) => (result ? ['Appraisal'] : []),
    }),
    addOffer: build.mutation<Appraisal, OfferArgs>({
      query: ({ id, body }) => ({ url: `${appraisalUrl(id)}/offers`, method: 'POST', body }),
      invalidatesTags: (result) => (result ? ['Appraisal'] : []),
    }),
    addAppraisalPhoto: build.mutation<Appraisal, AppraisalFileArgs>({
      query: ({ id, file }) => ({
        url: `${appraisalUrl(id)}/photos`,
        method: 'POST',
        body: fileBody(file),
      }),
      invalidatesTags: (result) => (result ? ['Appraisal'] : []),
    }),
    uploadAppraisalDocument: build.mutation<Appraisal, AppraisalFileArgs>({
      query: ({ id, file }) => ({
        url: `${appraisalUrl(id)}/documents`,
        method: 'POST',
        body: fileBody(file),
      }),
      invalidatesTags: (result) => (result ? ['Appraisal'] : []),
    }),
    deleteAppraisalDocument: build.mutation<Appraisal, AppraisalDocumentArgs>({
      query: ({ id, document_id: documentId }) => ({
        url: `${appraisalUrl(id)}/documents/${encodeURIComponent(documentId)}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result) => (result ? ['Appraisal'] : []),
    }),
    addAppraisalNote: build.mutation<Appraisal, AppraisalNoteArgs>({
      query: ({ id, body }) => ({
        url: `${appraisalUrl(id)}/notes`,
        method: 'POST',
        body: { body },
      }),
      invalidatesTags: (result) => (result ? ['Appraisal'] : []),
    }),
  }),
});

export const {
  useGetAppraisalsQuery,
  useCreateAppraisalMutation,
  useUpdateAppraisalMutation,
  useAddOfferMutation,
  useAddAppraisalPhotoMutation,
  useUploadAppraisalDocumentMutation,
  useDeleteAppraisalDocumentMutation,
  useAddAppraisalNoteMutation,
} = appraisalsApi;
