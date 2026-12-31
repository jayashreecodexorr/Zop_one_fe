import { FormSection } from './form-section';
import { CREATE_LEAD_TEXT } from './lead-create.constants';
import type { NotesSectionProps } from './lead-create.types';

/** A note only the team sees. */
export function NotesSection({ value, onChange }: NotesSectionProps) {
  return (
    <FormSection title={CREATE_LEAD_TEXT.NOTES} isHalf>
      <textarea
        aria-label={CREATE_LEAD_TEXT.NOTES}
        placeholder={CREATE_LEAD_TEXT.NOTE_PLACEHOLDER}
        value={value}
        onChange={({ target }) => onChange(target.value)}
        className="border-line placeholder:text-muted min-h-18 w-full resize-y rounded-md border bg-white px-3 py-2 text-sm"
      />
    </FormSection>
  );
}
