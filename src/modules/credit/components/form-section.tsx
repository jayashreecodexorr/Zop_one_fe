import type { FormSectionProps, SelectErrorProps } from './applicant-form.types';

/** A titled part of the applicant form. */
export function FormSection({ title, children }: FormSectionProps) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="border-line border-b pb-2 text-sm font-bold">{title}</h3>
      {children}
    </section>
  );
}

/** A select with its error below it. */
export function SelectError({ message, children }: SelectErrorProps) {
  return (
    <div className="flex flex-col gap-1.5" data-invalid={message ? true : undefined}>
      {children}
      {message && <p className="text-danger text-xs">{message}</p>}
    </div>
  );
}
