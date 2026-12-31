import { Paperclip } from 'lucide-react';
import { useId } from 'react';
import { COMMON_TEXT } from '../../constants/text.constants';
import type { FileFieldProps } from './record-panel.types';

/** One file of a form; it is uploaded when the form is saved. */
export function FileField({ label, file, error, isRequired = false, onChange }: FileFieldProps) {
  const id = useId();

  return (
    <div className="flex flex-col gap-1.5" data-invalid={error ? true : undefined}>
      <p className="text-sm font-medium">
        {label}
        {isRequired && <span className="text-danger"> *</span>}
      </p>
      <label
        htmlFor={id}
        className="border-line focus-within:border-primary flex h-9 cursor-pointer items-center gap-2 rounded-md border px-3 text-sm hover:bg-slate-50"
      >
        <Paperclip size={14} className="shrink-0" />
        <span className="truncate">{file ? file.name : COMMON_TEXT.CHOOSE_FILE}</span>
        <input
          id={id}
          type="file"
          aria-label={label}
          className="sr-only"
          onChange={({ target }) => {
            onChange(target.files?.[0] ?? null);
            // The same file can be chosen again
            target.value = '';
          }}
        />
      </label>
      {error && <p className="text-danger text-xs">{error}</p>}
    </div>
  );
}
