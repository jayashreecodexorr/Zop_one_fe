import { TONE_CLASSES } from '../../constants/colors.constants';
import { cn } from '../../utils/cn';
import { StatusDot } from './status-dot';
import type { BadgeProps } from './ui.types';

export function Badge({ tone, dot, icon: Icon, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap',
        // The tick is a filled circle
        '[&_.lucide-circle-check]:fill-success [&_.lucide-circle-check]:text-success-soft',
        TONE_CLASSES[tone],
      )}
    >
      {dot && <StatusDot dot={dot} />}
      {Icon && <Icon size={14} />}
      {children}
    </span>
  );
}
