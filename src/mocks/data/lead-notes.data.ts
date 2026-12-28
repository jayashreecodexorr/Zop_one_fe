import type { LeadDetail, LeadNote } from '@/modules/leads';
import { december } from '../mock-utils';
import type { MockNote } from '../mocks.types';
import { USERS } from './users.data';

/** Every note of the demo; Michael's pinned note is also in his conversation. */
export const NOTES: MockNote[] = [
  {
    id: 'note-1',
    lead_id: 'lead-1',
    authorId: USERS.sam.id,
    author: USERS.sam.name,
    body: '@Devin Customer has a 2019 Corolla to trade. Please have the Civic ready.',
    is_pinned: true,
    at: december(8, '10:25'),
  },
  {
    id: 'note-2',
    lead_id: 'lead-1',
    authorId: USERS.devin.id,
    author: USERS.devin.name,
    body: 'Prefers texts after 5 pm. Wife will join for the test drive.',
    is_pinned: false,
    at: december(8, '10:40'),
  },
];

export const noteOf = (
  { id, body: text, author, is_pinned: isPinned, at, authorId }: MockNote,
  userId: string,
): LeadNote => ({
  id,
  body: text,
  author,
  is_pinned: isPinned,
  at,
  is_mine: authorId === userId,
});

/** Pinned first, then newest first, as the backend sends them. */
export const notesOf = (leadId: string, userId: string): LeadNote[] =>
  NOTES.filter((note) => note.lead_id === leadId)
    .sort(
      (first, second) =>
        Number(second.is_pinned) - Number(first.is_pinned) || second.at.localeCompare(first.at),
    )
    .map((note) => noteOf(note, userId));

/** The parts of a lead's detail that come from its notes. */
export const noteSummaryOf = (
  leadId: string,
  userId: string,
): Pick<LeadDetail, 'pinned_note' | 'notes_count'> => {
  const notes = notesOf(leadId, userId);
  return {
    pinned_note: notes.find(({ is_pinned: isPinned }) => isPinned) ?? null,
    notes_count: notes.length,
  };
};
