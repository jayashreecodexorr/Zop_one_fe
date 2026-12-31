import { cn } from '@/shared/utils/cn';
import type { FormSectionProps } from './lead-create.types';

/** A heading of the lead form with its fields below, in two columns. */
export function FormSection({ title, meta, isHalf = false, children }: FormSectionProps) {
  return (
    <section aria-label={title} className="flex flex-col gap-4">
      <header className="flex min-h-6 flex-wrap items-center gap-2.5">
        <h2 className="flex-1 text-subheading font-bold">{title}</h2>
        {meta}
      </header>
      <div className={cn('grid gap-x-10 gap-y-4', !isHalf && 'lg:grid-cols-2')}>{children}</div>
    </section>
  );
}
