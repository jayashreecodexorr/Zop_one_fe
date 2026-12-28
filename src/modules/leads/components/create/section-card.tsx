import { cn } from '@/shared/utils/cn';
import type { SectionCardProps } from './lead-create.types';

/** A numbered card of the lead form; its fields sit in two columns. */
export function SectionCard({ number, title, meta, className, children }: SectionCardProps) {
  return (
    <section
      aria-label={title}
      className={cn(
        'flex flex-col gap-3 rounded-xl border border-gray-200 bg-white px-5 py-3.5',
        className,
      )}
    >
      <header className="flex min-h-7 items-center gap-2.5">
        <span className="flex size-5.5 shrink-0 items-center justify-center rounded-full bg-tint text-primary text-xs font-bold">
          {number}
        </span>
        <h2 className="flex-1 text-[15px] font-semibold">{title}</h2>
        {typeof meta === 'string' ? (
          <span className="text-[12.5px] text-gray-500">{meta}</span>
        ) : (
          meta
        )}
      </header>
      {children}
    </section>
  );
}
