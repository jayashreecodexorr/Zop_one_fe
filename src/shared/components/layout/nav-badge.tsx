import { cn } from '../../utils/cn';
import type { NavBadgeProps } from './layout.types';

export const ROW =
  'flex h-9 shrink-0 items-center gap-2 rounded-md px-2 font-medium transition-colors';

/** Plain count at the end of a row; it turns purple on the open page. */
export function NavBadge({ count, isActive }: NavBadgeProps) {
  return (
    <span
      className={cn(
        'min-w-4.5 text-right text-xs font-medium',
        isActive ? 'text-primary' : 'text-muted',
      )}
    >
      {count}
    </span>
  );
}
