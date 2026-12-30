import type { TextAreaFieldProps } from './ui.types';

/** Longer text with its label above it. */
export function TextAreaField({ label, ...props }: TextAreaFieldProps) {
  return (
    <label className="flex flex-col gap-1.5 text-xs font-medium">
      {label}
      <textarea
        className="border-line placeholder:text-muted min-h-16 resize-y rounded-md border bg-white px-3 py-2 text-sm font-normal"
        {...props}
      />
    </label>
  );
}
