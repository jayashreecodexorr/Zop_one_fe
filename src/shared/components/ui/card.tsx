import { cn } from '../../utils/cn';
import type { CardProps } from './ui.types';

const PADDINGS = { none: '', sm: 'px-3.5 py-3', md: 'p-5' } as const;

/** `sm` is the compact card of the side panels. */
export function Card({
  title,
  icon: Icon,
  action,
  padding = 'md',
  className,
  children,
}: CardProps) {
  return (
    <section
      className={cn(
        'border-line rounded-card shadow-card border bg-white',
        PADDINGS[padding],
        className,
      )}
    >
      {title && (
        <header
          className={cn(
            'flex items-center justify-between gap-3',
            padding === 'sm' ? 'mb-1.5' : 'mb-4',
          )}
        >
          <h2
            className={cn(
              'flex items-center gap-2',
              padding === 'sm' ? 'text-subheading font-bold' : 'text-section font-bold',
            )}
          >
            {Icon && <Icon size={padding === 'sm' ? 18 : 20} />}
            {title}
          </h2>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}
