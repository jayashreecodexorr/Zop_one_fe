import { useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { notify } from '@/shared/utils/notify';
import { useAddLeadNoteMutation, useUpdateLeadNoteMutation } from '../../lead-notes.api';
import { PeopleSelect } from '../people-select';
import { NOTE_MAX_LENGTH, NOTES_TEXT } from './lead-detail.constants';
import type { NoteDialogProps } from './lead-detail.types';

/** Adds a note, or changes the text of the user's own note. */
export function NoteDialog({ leadId, note, onClose }: NoteDialogProps) {
  const [text, setText] = useState(note?.body ?? '');
  const [mentions, setMentions] = useState<string[]>(note?.mentioned_user_ids ?? []);
  const [isPinned, setIsPinned] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [addNote, adding] = useAddLeadNoteMutation();
  const [updateNote, updating] = useUpdateLeadNoteMutation();
  const trimmed = text.trim();

  return (
    <FormDialog
      title={note ? NOTES_TEXT.EDIT : NOTES_TEXT.ADD}
      submitLabel={NOTES_TEXT.SAVE}
      error={adding.error ?? updating.error}
      isBusy={adding.isLoading || updating.isLoading}
      onSubmit={(event) => {
        event.preventDefault();
        setIsChecked(true);
        if (!trimmed) return;
        const saved = note
          ? updateNote({
              lead_id: leadId,
              id: note.id,
              body: { body: trimmed, mentioned_user_ids: mentions },
            })
          : addNote({
              lead_id: leadId,
              body: { body: trimmed, is_pinned: isPinned, mentioned_user_ids: mentions },
            });
        void saved.then(({ data }) => {
          if (!data) return;
          notify.success(note ? NOTES_TEXT.SAVED : NOTES_TEXT.ADDED);
          onClose();
        });
      }}
      onClose={onClose}
    >
      <label className="flex flex-col gap-1.5 text-xs font-medium">
        {NOTES_TEXT.NOTE}
        <textarea
          placeholder={NOTES_TEXT.PLACEHOLDER}
          value={text}
          maxLength={NOTE_MAX_LENGTH}
          aria-invalid={isChecked && !trimmed}
          onChange={({ target }) => setText(target.value)}
          className="border-line placeholder:text-muted aria-invalid:border-danger min-h-28 resize-y rounded-md border bg-white px-3 py-2 text-sm font-normal"
        />
      </label>
      {isChecked && !trimmed && <p className="text-danger text-xs">{NOTES_TEXT.REQUIRED}</p>}
      <div className="flex flex-col gap-1.5 text-xs font-medium">
        {NOTES_TEXT.MENTIONS}
        <PeopleSelect
          label={NOTES_TEXT.MENTIONS}
          value={mentions}
          onChange={setMentions}
          className="rounded-md font-normal"
        />
      </div>
      {!note && (
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={isPinned}
            onChange={({ target }) => setIsPinned(target.checked)}
            className="accent-primary size-4"
          />
          {NOTES_TEXT.PIN}
        </label>
      )}
    </FormDialog>
  );
}
