import { PencilLine, Pin } from 'lucide-react';
import { useState } from 'react';
import { IconButton } from '@/shared/components/ui/icon-button';
import { DETAIL_TEXT } from './lead-detail.constants';
import type { PinnedNoteCardProps } from './lead-detail.types';
import { NoteDialog } from './note-dialog';

/** The pinned note; its author can change the text here. */
export function PinnedNoteCard({ leadId, note }: PinnedNoteCardProps) {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <section className="rounded-card relative flex items-center gap-2.5 border border-amber-200 bg-note px-3 py-1.5">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-amber-100 text-amber-600">
        <Pin size={16} className="rotate-45" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="font-semibold">{DETAIL_TEXT.PINNED_NOTE}</h2>
        <p className="text-[11px]">{note.body}</p>
      </div>
      {note.is_mine && (
        <div className="absolute top-0 right-1">
          <IconButton
            icon={PencilLine}
            label={DETAIL_TEXT.EDIT_NOTE}
            iconSize={15}
            onClick={() => setIsEditing(true)}
          />
        </div>
      )}
      {isEditing && <NoteDialog leadId={leadId} note={note} onClose={() => setIsEditing(false)} />}
    </section>
  );
}
