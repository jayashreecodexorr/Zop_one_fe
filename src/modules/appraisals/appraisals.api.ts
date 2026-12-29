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

/** Every change reloads the list, the trade-in on the Vehicles tab, and the lead with its activity. */
const tagsOf = (result: Appraisal | undefined) =>
  result ? (['Appraisal', 'VehicleInterest', { type: 'Lead', id: result.lead_id }] as const) : [];

/** Every change answers with the whole appraisal. */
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
      invalidatesTags: tagsOf,
    }),
    updateAppraisal: build.mutation<Appraisal, UpdateAppraisalArgs>({
      query: ({ id, body }) => ({ url: appraisalUrl(id), method: 'PATCH', body }),
      invalidatesTags: tagsOf,
    }),
    addOffer: build.mutation<Appraisal, OfferArgs>({
      query: ({ id, body }) => ({ url: `${appraisalUrl(id)}/offers`, method: 'POST', body }),
      invalidatesTags: tagsOf,
    }),
    addAppraisalPhoto: build.mutation<Appraisal, AppraisalFileArgs>({
      query: ({ id, file }) => ({
        url: `${appraisalUrl(id)}/photos`,
        method: 'POST',
        body: fileBody(file),
      }),
      invalidatesTags: tagsOf,
    }),
    uploadAppraisalDocument: build.mutation<Appraisal, AppraisalFileArgs>({
      query: ({ id, file }) => ({
        url: `${appraisalUrl(id)}/documents`,
        method: 'POST',
        body: fileBody(file),
      }),
      invalidatesTags: tagsOf,
    }),
    deleteAppraisalDocument: build.mutation<Appraisal, AppraisalDocumentArgs>({
      query: ({ id, document_id: documentId }) => ({
        url: `${appraisalUrl(id)}/documents/${encodeURIComponent(documentId)}`,
        method: 'DELETE',
      }),
      invalidatesTags: tagsOf,
    }),
    addAppraisalNote: build.mutation<Appraisal, AppraisalNoteArgs>({
      query: ({ id, body }) => ({
        url: `${appraisalUrl(id)}/notes`,
        method: 'POST',
        body: { body },
      }),
      invalidatesTags: tagsOf,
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
