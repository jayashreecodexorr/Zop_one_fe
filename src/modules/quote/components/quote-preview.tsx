import { dayOrDash } from '@/shared/utils/display-value';
import { formatAmount } from '@/shared/utils/format-currency';
import { cn } from '@/shared/utils/cn';
import { FREQUENCY_UNITS, QUOTE_TEXT as TEXT } from '../quote.constants';
import type { QuotePreviewProps } from '../quote.types';
import { previewLines } from '../quote.utils';

/** The customer's copy: every line of the price as the backend saved it. */
export function QuotePreview({ lead, vehicle, version }: QuotePreviewProps) {
  const { payment_amount: payment, payment_frequency: frequency } = version;

  return (
    <div className="bg-page rounded-xl p-4 text-sm">
      {lead && (
        <p>
          {TEXT.HELLO} {lead.name.split(' ')[0]}, {TEXT.INTRO} {lead.dealership}:
        </p>
      )}
      <p className="mt-2 font-semibold">
        {vehicle.name}
        {vehicle.inventory && (
          <span className="text-muted font-normal"> · #{vehicle.inventory.stock_number}</span>
        )}
      </p>
      <dl className="mt-3 flex flex-col gap-1.5">
        {previewLines(version).map(({ label, value, isTotal }, index) => (
          <div
            key={`${label}-${index}`}
            className={cn(
              'flex justify-between gap-3',
              isTotal && 'border-line border-t pt-1.5 font-bold',
            )}
          >
            <dt className={cn(!isTotal && 'text-muted')}>{label}</dt>
            <dd>{formatAmount(value)}</dd>
          </div>
        ))}
      </dl>
      {version.net_price === null && <p className="text-muted mt-2 text-xs">{TEXT.PAYOFF_OPEN}</p>}
      {payment !== null && frequency !== null && (
        <p className="bg-tint text-primary mt-3 rounded-lg px-3 py-2.5 text-center">
          <span className="text-title block font-bold">
            {formatAmount(payment)} {TEXT.PER} {FREQUENCY_UNITS[frequency]}
          </span>
          <span className="text-xs">
            {version.term_months} {TEXT.MONTHS} {version.apr_percent}%
          </span>
        </p>
      )}
      <p className="text-muted mt-3 text-xs">
        {version.expires_on && `${TEXT.VALID} ${dayOrDash(version.expires_on)}. `}
        {TEXT.NOTE}
      </p>
    </div>
  );
}
