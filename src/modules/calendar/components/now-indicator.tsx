import type { NowIndicatorProps } from '../calendar-props.types';

/** The red line at the time now, over the full width of today, with a dot on its left end. */
export function NowIndicator({ top }: NowIndicatorProps) {
  return (
    <div
      data-now
      aria-hidden
      className="bg-now pointer-events-none absolute inset-x-0 z-10 h-0.5 -translate-y-1/2"
      style={{ top }}
    >
      <span className="bg-now absolute top-1/2 -left-1.5 size-3 -translate-y-1/2 rounded-full" />
    </div>
  );
}
