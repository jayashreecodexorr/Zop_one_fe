import { CREATE_LEAD_TEXT } from './lead-create.constants';
import type { NotesSectionProps } from './lead-create.types';
import { SectionCard } from './section-card';

/** Grows with its column, so the left side matches the height of the right one. */
export function NotesSection({ value, onChange }: NotesSectionProps) {
  return (
    <SectionCard number={4} title={CREATE_LEAD_TEXT.NOTES} className="flex-1">
      <textarea
        aria-label={CREATE_LEAD_TEXT.NOTES}
        placeholder={CREATE_LEAD_TEXT.NOTE_PLACEHOLDER}
        value={value}
        onChange={({ target }) => onChange(target.value)}
        className="min-h-20 w-full flex-1 resize-y rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm placeholder:text-gray-500"
      />
    </SectionCard>
  );
}
