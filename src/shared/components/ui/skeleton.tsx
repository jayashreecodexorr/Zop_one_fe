import { COMMON_TEXT } from '../../constants/text.constants';
import { cn } from '../../utils/cn';
import type { SkeletonProps } from './ui.types';

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      role="status"
      aria-label={COMMON_TEXT.LOADING}
      className={cn('animate-pulse rounded-xl bg-slate-200/70', className)}
    />
  );
}
