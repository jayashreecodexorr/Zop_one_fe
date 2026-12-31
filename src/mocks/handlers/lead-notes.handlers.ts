import { http } from 'msw';
import { changesFor, previewOf } from '../data/lead-activity.data';
import { localDateTime } from '@/shared/utils/format-date';
import type { CreateNoteDto, UpdateNoteDto } from '@/modules/leads';
import { NOTES, noteOf, notesOf } from '../data/lead-notes.data';
import { LEADS } from '../data/leads.data';
import { MESSAGE_TEMPLATES } from '../data/message-templates.data';
import { can } from '../data/scope.data';
import { crmUserOf } from '../data/users.data';
import { apiUrl, created, failure, notFound, success } from '../mock-utils';
import type { IdParams, NoteParams } from '../mocks.types';

const NOTE_MAX_LENGTH = 1000;
const NOTES_URL = apiUrl('/leads/:id/notes');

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
    const {
      body: text,
      is_pinned: isPinned,
      mentioned_user_ids: mentions = [],
    } = await request.json();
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
      mentioned_user_ids: mentions,
      at: localDateTime(new Date()),
    };
    NOTES.push(note);
    if (isPinned) unpinOthers(params.id, note.id);
    const changes = changesFor(params.id, request);
    changes?.event('note_added', previewOf(note.body));
    if (isPinned) changes?.notePinned();
    return created(noteOf(note, user.id), 'Note added');
  }),
  http.patch<NoteParams, UpdateNoteDto>(`${NOTES_URL}/:note_id`, async ({ params, request }) => {
    const note = NOTES.find(
      ({ id, lead_id: leadId }) => id === params.note_id && leadId === params.id,
    );
    if (!note) return notFound();
    if (!can(request, 'leads.update')) return failure('FORBIDDEN');
    const { body: text, is_pinned: isPinned, mentioned_user_ids: mentions } = await request.json();
    const user = crmUserOf(request);
    if (text !== undefined && note.authorId !== user.id) {
      return failure('FORBIDDEN', 'Only the author can change a note');
    }
    const error = textError(text);
    if (error) return failure('VALIDATION_FAILED', error);
    const changes = changesFor(note.lead_id, request);
    if (mentions) note.mentioned_user_ids = mentions;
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
  // The log of a demo lead already has everything
  http.get<IdParams>(apiUrl('/leads/:id/activity'), () => success([])),
  http.get(apiUrl('/message-templates'), () => success(MESSAGE_TEMPLATES)),
];
