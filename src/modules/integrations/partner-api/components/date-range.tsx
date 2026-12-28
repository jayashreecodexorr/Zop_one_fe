import { PARTNER_TEXT } from '../partner-api.constants';
import type { DateRangeProps } from '../partner-api.types';

const DATE_INPUT = 'border-line h-9 rounded-md border bg-white px-2 text-xs';

/** From and To days of a log filter; each one limits the other. */
export function DateRange({ from, to, onChange }: DateRangeProps) {
  return (
    <>
      <label className="flex items-center gap-1.5 text-xs">
        {PARTNER_TEXT.FROM}
        <input
          type="date"
          value={from}
          max={to || undefined}
          onChange={({ target }) => onChange({ from: target.value })}
          className={DATE_INPUT}
        />
      </label>
      <label className="flex items-center gap-1.5 text-xs">
        {PARTNER_TEXT.TO}
        <input
          type="date"
          value={to}
          min={from || undefined}
          onChange={({ target }) => onChange({ to: target.value })}
          className={DATE_INPUT}
        />
      </label>
    </>
  );
}
