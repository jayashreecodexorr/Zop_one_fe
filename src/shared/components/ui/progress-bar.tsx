import { cn } from '../../utils/cn';
import type { ProgressBarProps } from './ui.types';

const TONES = {
  primary: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
} as const;

export function ProgressBar({ value, max, tone = 'primary' }: ProgressBarProps) {
  return (
    <span className="block h-1.5 overflow-hidden rounded-full bg-slate-200">
      <span
        className={cn('block h-full rounded-full', TONES[tone])}
        style={{ width: `${max ? Math.min((value / max) * 100, 100) : 0}%` }}
      />
    </span>
  );
}
