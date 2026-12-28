import { TONE_CLASSES } from '../../constants/colors.constants';
import { cn } from '../../utils/cn';
import type { StatCardProps } from './ui.types';

export function StatCard({ label, value, icon: Icon, tone }: StatCardProps) {
  return (
    <div
      className={cn(
        'border-line rounded-card shadow-card flex items-center gap-3 border bg-white px-3.5 py-2',
      )}
    >
      <span
        className={cn(
          'flex size-9 shrink-0 items-center justify-center rounded-full',
          TONE_CLASSES[tone],
        )}
      >
        <Icon size={18} />
      </span>
      <span className="min-w-0">
        <span className="block text-lg leading-6 font-bold">{value}</span>
        <span className="block truncate text-xs text-slate-600">{label}</span>
      </span>
    </div>
  );
}
