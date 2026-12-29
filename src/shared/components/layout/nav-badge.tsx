import { cn } from '../../utils/cn';
import type { NavBadgeProps } from './layout.types';

export const ROW =
  'flex h-9 shrink-0 items-center gap-3.5 rounded-lg px-3 text-nav transition-colors';

/** Plain count at the end of a row; it is bold on the open page. */
export function NavBadge({ count, isActive }: NavBadgeProps) {
  return (
    <span
      className={cn('min-w-4.5 text-right text-button', isActive ? 'font-bold' : 'font-medium')}
    >
      {count}
    </span>
  );
}
