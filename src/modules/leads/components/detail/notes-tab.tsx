import { PencilLine, Pin, PinOff, Plus } from 'lucide-react';
import { useState } from 'react';
import { useCan } from '@/modules/auth';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { IconButton } from '@/shared/components/ui/icon-button';
import { RowsSkeleton } from '@/shared/components/ui/skeletons';
import { cn } from '@/shared/utils/cn';
import { formatDateTime } from '@/shared/utils/format-date';
import { useGetLeadNotesQuery } from '../../lead-notes.api';
import { usePeople } from '../../hooks/use-people';
import type { LeadNote } from '../../leads.types';
import { NOTES_TEXT } from './lead-detail.constants';
import type { LeadSectionProps } from './lead-detail.types';
import { NoteDialog } from './note-dialog';
import { usePinNote } from './use-pin-note';

/** Every note of the lead, the pinned one first; add, edit your own, pin or unpin. */
export function NotesTab({ lead }: LeadSectionProps) {
  const { data: notes } = useGetLeadNotesQuery(lead.id);
  const canChange = useCan('leads.update');
  const { pin, isPinning } = usePinNote(lead.id);
  const { people } = usePeople();
  const namesOf = ({ mentioned_user_ids: ids = [] }: LeadNote): string[] =>
    people.filter(({ id }) => ids.includes(id)).map(({ name }) => `@${name}`);
  // Null adds a note; a note edits it
  const [editing, setEditing] = useState<LeadNote | null>();

  return (
    <div className="flex h-full flex-col gap-2 overflow-y-auto p-2">
      <header className="flex items-center justify-between gap-2">
        <h2 className="text-subheading font-bold">
          {NOTES_TEXT.NOTES} ({notes?.length ?? lead.tab_counts.notes})
        </h2>
        {canChange && (
          <Button size="sm" variant="outline" onClick={() => setEditing(null)}>
            <Plus size={14} />
            {NOTES_TEXT.ADD}
          </Button>
        )}
      </header>
      {!notes && <RowsSkeleton rows={3} isBoxed />}
      {notes?.length === 0 && (
        <p className="text-muted py-6 text-center text-xs">{NOTES_TEXT.EMPTY}</p>
      )}
      <ul className="flex flex-col gap-2">
        {notes?.map((note) => (
          <li
            key={note.id}
            className={cn(
              'flex items-start gap-2 rounded-md border px-3 py-2',
              note.is_pinned ? 'bg-note border-line' : 'border-line bg-white',
            )}
          >
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="font-medium">{note.author}</span>
                <span className="text-muted">{formatDateTime(note.at)}</span>
                {note.is_pinned && <Badge tone="warning">{NOTES_TEXT.PINNED}</Badge>}
              </p>
              <p className="mt-0.5 text-compact whitespace-pre-line">{note.body}</p>
              {namesOf(note).length > 0 && (
                <p className="text-primary mt-0.5 text-xs">
                  {NOTES_TEXT.MENTIONED} {namesOf(note).join(', ')}
                </p>
              )}
            </div>
            {canChange && (
              <IconButton
                icon={note.is_pinned ? PinOff : Pin}
                label={note.is_pinned ? NOTES_TEXT.UNPIN_NOTE : NOTES_TEXT.PIN_NOTE}
                iconSize={14}
                disabled={isPinning}
                onClick={() => pin(note.id, !note.is_pinned)}
              />
            )}
            {canChange && note.is_mine && (
              <IconButton
                icon={PencilLine}
                label={NOTES_TEXT.EDIT}
                iconSize={14}
                onClick={() => setEditing(note)}
              />
            )}
          </li>
        ))}
      </ul>
      {editing !== undefined && (
        <NoteDialog
          leadId={lead.id}
          note={editing ?? undefined}
          onClose={() => setEditing(undefined)}
        />
      )}
    </div>
  );
}
