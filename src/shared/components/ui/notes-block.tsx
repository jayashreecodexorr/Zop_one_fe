import { Plus } from 'lucide-react';
import { useState } from 'react';
import { COMMON_TEXT } from '../../constants/text.constants';
import { dayOrDash } from '../../utils/display-value';
import { Avatar } from './avatar';
import { Button } from './button';
import { FormDialog } from './form';
import { InfoBlock } from './info-block';
import type { NotesBlockProps } from './record-panel.types';

const NOTE_MAX_LENGTH = 1000;

/** Notes of a record with their authors, and a dialog to add one. */
export function NotesBlock({
  icon,
  title,
  addLabel,
  emptyText,
  notes,
  error,
  isSaving,
  onAdd,
}: NotesBlockProps) {
  const [text, setText] = useState<string>();
  const close = () => setText(undefined);

  return (
    <InfoBlock
      icon={icon}
      title={title}
      action={
        <Button variant="outline" size="sm" onClick={() => setText('')}>
          <Plus size={14} />
          {addLabel}
        </Button>
      }
    >
      {notes.length === 0 ? (
        <p className="text-muted text-xs">{emptyText}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {notes.map((note) => (
            <li key={note.id} className="flex gap-2.5">
              <Avatar name={note.author} size="sm" />
              <div className="min-w-0">
                <p className="text-sm">
                  <span className="font-semibold">{note.author}</span>
                  <span className="text-muted ml-2 text-xs">{dayOrDash(note.at)}</span>
                </p>
                <p className="mt-0.5 text-sm whitespace-pre-line">{note.body}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      {text !== undefined && (
        <FormDialog
          title={addLabel}
          submitLabel={COMMON_TEXT.SAVE}
          error={error}
          isBusy={isSaving}
          isDisabled={!text.trim()}
          onSubmit={(event) => {
            event.preventDefault();
            void onAdd(text.trim()).then((isSaved) => isSaved && close());
          }}
          onClose={close}
        >
          <label className="flex flex-col gap-1.5 text-xs font-medium">
            {COMMON_TEXT.NOTE}
            <textarea
              value={text}
              maxLength={NOTE_MAX_LENGTH}
              onChange={({ target }) => setText(target.value)}
              className="border-line min-h-28 resize-y rounded-md border bg-white px-3 py-2 text-sm font-normal"
            />
          </label>
        </FormDialog>
      )}
    </InfoBlock>
  );
}
