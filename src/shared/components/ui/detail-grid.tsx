import { cn } from '../../utils/cn';
import type { DetailGridProps } from './record-panel.types';

const COLUMNS = {
  2: 'grid-cols-2',
  3: 'grid-cols-2 sm:grid-cols-3',
  4: 'grid-cols-2 sm:grid-cols-4',
  // Five or six only when the panel around it is wide enough
  5: 'grid-cols-2 sm:grid-cols-3 @4xl:grid-cols-5',
  6: 'grid-cols-2 sm:grid-cols-3 @3xl:grid-cols-6',
};

/** Small labels above larger values. */
export function DetailGrid({ items, columns = 3 }: DetailGridProps) {
  return (
    <dl className={cn('grid gap-x-4 gap-y-3', COLUMNS[columns])}>
      {items.map(({ label, value }) => (
        <div key={label} className="min-w-0">
          <dt className="text-muted text-label">{label}</dt>
          <dd className="mt-0.5 truncate text-value font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
