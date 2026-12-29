import { TileSkeleton } from '@/shared/components/ui/skeletons';
import { ProgressBar } from '@/shared/components/ui/progress-bar';
import { TONE_CLASSES } from '@/shared/constants/colors.constants';
import { cn } from '@/shared/utils/cn';
import type { KpiGridProps } from '../home.types';

const TILE = 'border-line rounded-card shadow-card border bg-white p-3.5';

/** Six number cards in one row on wide screens. */
export function KpiGrid({ tiles }: KpiGridProps) {
  return (
    <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
      {tiles
        ? tiles.map(({ label, value, hint, icon: Icon, tone, progress }) => (
            <div key={label} className={TILE}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted text-xs font-medium">{label}</span>
                <span
                  className={cn(
                    'flex size-7 shrink-0 items-center justify-center rounded-lg',
                    TONE_CLASSES[tone],
                  )}
                >
                  <Icon size={15} />
                </span>
              </div>
              <p className="text-title mt-1 font-bold">{value}</p>
              {progress && <ProgressBar value={progress.value} max={progress.max} />}
              <p className="text-muted mt-1 text-xs">{hint}</p>
            </div>
          ))
        : Array.from({ length: 6 }, (_, index) => <TileSkeleton key={index} className="h-28" />)}
    </div>
  );
}
