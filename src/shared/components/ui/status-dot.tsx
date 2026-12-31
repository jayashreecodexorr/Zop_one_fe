import { cn } from '../../utils/cn';
import type { StatusDotProps } from './ui.types';

/** The colour of a status, before its name. */
export function StatusDot({ dot }: StatusDotProps) {
  return <span aria-hidden className={cn('size-2 shrink-0 rounded-full', dot)} />;
}
