import { baseApi } from '@/services/base-api';
import type { AddNoteArgs, LeadInquiry, LeadNote, UpdateNoteArgs } from './leads.types';

const notesUrl = (leadId: string): string => `/leads/${encodeURIComponent(leadId)}/notes`;

/** A note changes the notes tab, the pinned card and count of the lead, and the conversation. */
const changedBy = (leadId: string) => [
  { type: 'Note' as const, id: leadId },
  { type: 'Lead' as const, id: leadId },
  'Message' as const,
];

const leadNotesApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getLeadNotes: build.query<LeadNote[], string>({
      query: notesUrl,
      providesTags: (_result, _error, leadId) => [{ type: 'Note', id: leadId }],
    }),
    addLeadNote: build.mutation<LeadNote, AddNoteArgs>({
      query: ({ lead_id: leadId, body }) => ({ url: notesUrl(leadId), method: 'POST', body }),
      invalidatesTags: (result, _error, { lead_id: leadId }) => (result ? changedBy(leadId) : []),
    }),
    updateLeadNote: build.mutation<LeadNote, UpdateNoteArgs>({
      query: ({ lead_id: leadId, id, body }) => ({
        url: `${notesUrl(leadId)}/${encodeURIComponent(id)}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (result, _error, { lead_id: leadId }) => (result ? changedBy(leadId) : []),
    }),
    getLeadInquiries: build.query<LeadInquiry[], string>({
      query: (leadId) => `/leads/${encodeURIComponent(leadId)}/inquiries`,
    }),
  }),
});

export const {
  useGetLeadNotesQuery,
  useAddLeadNoteMutation,
  useUpdateLeadNoteMutation,
  useGetLeadInquiriesQuery,
} = leadNotesApi;
