import { http } from 'msw';
import { changesFor, previewOf } from '../data/lead-activity.data';
import { localDateTime } from '@/shared/utils/format-date';
import type { CreateInquiryDto, CreateNoteDto, LeadInquiry, UpdateNoteDto } from '@/modules/leads';
import { NOTES, noteOf, notesOf } from '../data/lead-notes.data';
import { LEADS } from '../data/leads.data';
import { MESSAGE_TEMPLATES } from '../data/message-templates.data';
import { can } from '../data/scope.data';
import { crmUserOf } from '../data/users.data';
import { activityAt, apiUrl, created, december, failure, notFound, success } from '../mock-utils';
import type { IdParams, MockLead, NoteParams } from '../mocks.types';

const NOTE_MAX_LENGTH = 1000;
const NOTES_URL = apiUrl('/leads/:id/notes');

/** Michael asked three times; every other lead once, when it came in. */
const MICHAEL_INQUIRIES: LeadInquiry[] = [
  {
    id: 'inquiry-3',
    source: 'website',
    channel: 'email',
    vehicle: '2024 Hyundai Elantra',
    message: 'Is the Elantra still available? What would the payment be with $5,000 down?',
    received_at: december(8, '09:40'),
  },
  {
    id: 'inquiry-2',
    source: 'phone_up',
    channel: 'call',
    vehicle: '2023 Toyota Camry SE',
    message: 'Called to ask about the Camry and trade-in value of his Corolla.',
    received_at: december(5, '15:10'),
  },
  {
    id: 'inquiry-1',
    source: 'meta_ads',
    channel: 'sms',
    vehicle: '2024 Honda Civic EX',
    message: 'Interested in the Civic. Can I book a test drive?',
    received_at: december(1, '11:00'),
  },
];

/** Added in this visit, newest first. */
const ADDED_INQUIRIES: Record<string, LeadInquiry[]> = {};

const firstInquiryOf = (lead: MockLead): LeadInquiry => ({
  id: `${lead.id}-inquiry`,
  source: lead.source,
  channel: lead.source === 'phone_up' || lead.source === 'walk_in' ? 'call' : 'sms',
  vehicle: lead.vehicles[0] ?? null,
  message: '',
  received_at: activityAt(lead),
});

const inquiriesOf = (lead: MockLead): LeadInquiry[] => [
  ...(ADDED_INQUIRIES[lead.id] ?? []),
  ...(lead.id === 'lead-1' ? MICHAEL_INQUIRIES : [firstInquiryOf(lead)]),
];

const textError = (text: string | undefined): string | undefined => {
  if (text === undefined) return undefined;
  if (!text.trim()) return 'Write the note first';
  return text.length > NOTE_MAX_LENGTH ? `At most ${NOTE_MAX_LENGTH} characters` : undefined;
};

/** One pinned note per lead. */
const unpinOthers = (leadId: string, noteId: string) => {
  NOTES.filter((note) => note.lead_id === leadId && note.id !== noteId).forEach((note) => {
    note.is_pinned = false;
  });
};

export const leadNotesHandlers = [
  http.get<IdParams>(NOTES_URL, ({ params, request }) =>
    LEADS.some(({ id }) => id === params.id)
      ? success(notesOf(params.id, crmUserOf(request).id))
      : notFound(),
  ),
  http.post<IdParams, CreateNoteDto>(NOTES_URL, async ({ params, request }) => {
    if (!LEADS.some(({ id }) => id === params.id)) return notFound();
    if (!can(request, 'leads.update')) return failure('FORBIDDEN');
    const { body: text, is_pinned: isPinned } = await request.json();
    const error = textError(text);
    if (error) return failure('VALIDATION_FAILED', error);
    const user = crmUserOf(request);
    const note = {
      id: crypto.randomUUID(),
      lead_id: params.id,
      authorId: user.id,
      author: user.name,
      body: text.trim(),
      is_pinned: isPinned,
      at: localDateTime(new Date()),
    };
    NOTES.push(note);
    if (isPinned) unpinOthers(params.id, note.id);
    const changes = changesFor(params.id, request);
    changes?.event('note_added', previewOf(note.body));
    if (isPinned) changes?.notePinned();
    return created(noteOf(note, user.id), 'Note added');
  }),
  http.patch<NoteParams, UpdateNoteDto>(`${NOTES_URL}/:noteId`, async ({ params, request }) => {
    const note = NOTES.find(
      ({ id, lead_id: leadId }) => id === params.note_id && leadId === params.id,
    );
    if (!note) return notFound();
    if (!can(request, 'leads.update')) return failure('FORBIDDEN');
    const { body: text, is_pinned: isPinned } = await request.json();
    const user = crmUserOf(request);
    if (text !== undefined && note.authorId !== user.id) {
      return failure('FORBIDDEN', 'Only the author can change a note');
    }
    const error = textError(text);
    if (error) return failure('VALIDATION_FAILED', error);
    const changes = changesFor(note.lead_id, request);
    if (text !== undefined) {
      note.body = text.trim();
      changes?.event('note_edited', previewOf(note.body));
    }
    if (isPinned !== undefined && isPinned !== note.is_pinned) {
      if (isPinned) changes?.notePinned();
      else changes?.event('note_unpinned', previewOf(note.body));
    }
    if (isPinned !== undefined) note.is_pinned = isPinned;
    if (isPinned) unpinOthers(note.lead_id, note.id);
    return success(noteOf(note, user.id), 'Note saved');
  }),
  http.get<IdParams>(apiUrl('/leads/:id/inquiries'), ({ params }) => {
    const lead = LEADS.find(({ id }) => id === params.id);
    return lead ? success(inquiriesOf(lead)) : notFound();
  }),
  http.post<IdParams, CreateInquiryDto>(
    apiUrl('/leads/:id/inquiries'),
    async ({ params, request }) => {
      const lead = LEADS.find(({ id }) => id === params.id);
      if (!lead) return notFound();
      if (!can(request, 'leads.update')) return failure('FORBIDDEN');
      const body = await request.json();
      const inquiry: LeadInquiry = {
        id: crypto.randomUUID(),
        source: body.source,
        inquiry_type: body.inquiry_type,
        message: body.message,
        received_at: body.received_at,
        channel: null,
        vehicle: null,
      };
      ADDED_INQUIRIES[lead.id] = [inquiry, ...(ADDED_INQUIRIES[lead.id] ?? [])];
      return created(inquiriesOf(lead), 'Inquiry added');
    },
  ),
  // The log of a demo lead already has everything
  http.get<IdParams>(apiUrl('/leads/:id/activity'), () => success([])),
  http.get(apiUrl('/message-templates'), () => success(MESSAGE_TEMPLATES)),
];
