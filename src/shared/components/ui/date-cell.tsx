import { formatDay, formatTime } from '../../utils/format-date';
import type { DateCellProps } from './data-table.types';

/** The day, with the time below it. */
export function DateCell({ at }: DateCellProps) {
  if (!at) return '—';
  return (
    <span className="block leading-4 whitespace-nowrap">
      <span className="block">{formatDay(at)}</span>
      <span className="text-muted block text-caption">{formatTime(at)}</span>
    </span>
  );
}
