import { PencilLine, Pin } from 'lucide-react';
import { useState } from 'react';
import { IconButton } from '@/shared/components/ui/icon-button';
import { DETAIL_TEXT } from './lead-detail.constants';
import type { PinnedNoteCardProps } from './lead-detail.types';
import { NoteDialog } from './note-dialog';

/** The pinned note; its author can change the text here, or on the Notes tab when it has no id. */
export function PinnedNoteCard({ leadId, note }: PinnedNoteCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const ownNote = 'id' in note && note.is_mine ? note : undefined;

  return (
    <section className="rounded-card relative flex items-center gap-2.5 bg-note px-3 py-1.5">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-md">
        <Pin size={16} className="rotate-45" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="text-subheading font-bold">{DETAIL_TEXT.PINNED_NOTE}</h2>
        <p className="text-compact">{note.body}</p>
      </div>
      {ownNote && (
        <div className="absolute top-0 right-1">
          <IconButton
            icon={PencilLine}
            label={DETAIL_TEXT.EDIT_NOTE}
            iconSize={15}
            onClick={() => setIsEditing(true)}
          />
        </div>
      )}
      {isEditing && ownNote && (
        <NoteDialog leadId={leadId} note={ownNote} onClose={() => setIsEditing(false)} />
      )}
    </section>
  );
}
