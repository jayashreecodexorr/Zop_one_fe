import { formatCurrency } from '@/shared/utils/format-currency';
import { FREQUENCY_UNITS, QUOTE_TEXT } from '../quote.constants';
import type { QuotePreviewProps } from '../quote.types';

const CENTS = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' });

/** The message the customer gets, with every line of the price. */
export function QuotePreview({ quote, input, totals }: QuotePreviewProps) {
  const lines = [
    { label: QUOTE_TEXT.SUBTOTAL, value: formatCurrency(totals.subtotal) },
    ...(input.trade_in_value > 0
      ? [
          {
            label: `${QUOTE_TEXT.TRADE_IN}: ${input.trade_in_name}`,
            value: `−${formatCurrency(input.trade_in_value)}`,
          },
        ]
      : []),
    { label: QUOTE_TEXT.TAXABLE, value: formatCurrency(totals.taxable) },
    { label: `${QUOTE_TEXT.TAX} ${input.tax_rate}%`, value: CENTS.format(totals.tax) },
  ];

  return (
    <div className="bg-page rounded-xl p-4 text-sm">
      <p>
        {QUOTE_TEXT.HELLO} {quote.customer.name.split(' ')[0]}, {QUOTE_TEXT.INTRO}
      </p>
      <p className="mt-2 font-semibold">
        {quote.vehicle?.name ?? QUOTE_TEXT.VEHICLE}
        {quote.vehicle && (
          <span className="text-muted font-normal"> · #{quote.vehicle.stock_number}</span>
        )}
      </p>
      <dl className="mt-3 flex flex-col gap-1.5">
        {lines.map(({ label, value }) => (
          <div key={label} className="flex justify-between gap-3">
            <dt className="text-muted">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
        <div className="border-line flex justify-between gap-3 border-t pt-1.5 font-bold">
          <dt>{QUOTE_TEXT.TOTAL}</dt>
          <dd>{CENTS.format(totals.total)}</dd>
        </div>
      </dl>
      <p className="bg-tint text-primary mt-3 rounded-lg px-3 py-2.5 text-center">
        <span className="text-title block font-bold">
          {CENTS.format(totals.payment)} {QUOTE_TEXT.PER} {FREQUENCY_UNITS[input.frequency]}
        </span>
        <span className="text-xs">
          {formatCurrency(input.down_payment)} {QUOTE_TEXT.DOWN.toLowerCase()} · {input.term_months}{' '}
          {QUOTE_TEXT.MONTHS} {input.apr_percent}% {QUOTE_TEXT.APR}
        </span>
      </p>
      <p className="text-muted mt-3 text-xs">{QUOTE_TEXT.NOTE}</p>
    </div>
  );
}
