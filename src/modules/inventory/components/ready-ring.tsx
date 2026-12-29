import { cn } from '@/shared/utils/cn';
import { INVENTORY_TEXT, READY_FULL } from '../inventory.constants';
import type { ReadyRingProps } from '../inventory.types';

const SIZE = 34;
const STROKE = 3.5;
const RADIUS = (SIZE - STROKE) / 2;
const LENGTH = 2 * Math.PI * RADIUS;

/** Green when ready, orange while something is missing; a dash when it is not known. */
export function ReadyRing({ value }: ReadyRingProps) {
  if (value === undefined) return <span className="text-muted">{INVENTORY_TEXT.NONE}</span>;
  const isFull = value >= READY_FULL;
  return (
    <span
      role="img"
      aria-label={`${value}% ${INVENTORY_TEXT.READY}`}
      className="relative inline-flex size-[34px] items-center justify-center"
    >
      <svg width={SIZE} height={SIZE} className="absolute inset-0 -rotate-90" aria-hidden>
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          strokeWidth={STROKE}
          className="fill-none stroke-slate-200"
        />
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={LENGTH}
          strokeDashoffset={LENGTH * (1 - value / READY_FULL)}
          className={cn('fill-none', isFull ? 'stroke-success' : 'stroke-warning')}
        />
      </svg>
      <span className={cn('text-micro font-bold', isFull ? 'text-success' : 'text-warning')}>
        {value}
      </span>
    </span>
  );
}
