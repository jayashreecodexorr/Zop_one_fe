import { Card } from '@/shared/components/ui/card';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { FINANCE_FIELDS, FREQUENCY_OPTIONS, PRICE_FIELDS, QUOTE_TEXT } from '../quote.constants';
import type { QuoteField, QuoteFormProps } from '../quote.types';

export function QuoteForm({ input, onChange }: QuoteFormProps) {
  const field = ({ key, label, unit }: QuoteField) => (
    <TextField
      key={key}
      type="number"
      min={0}
      step="any"
      label={`${label} (${unit})`}
      value={String(input[key])}
      onChange={({ target }) => onChange({ [key]: Math.max(0, Number(target.value) || 0) })}
    />
  );

  return (
    <>
      <Card title={QUOTE_TEXT.PRICE}>
        <div className="grid gap-3 sm:grid-cols-2">{PRICE_FIELDS.map(field)}</div>
      </Card>
      <Card title={QUOTE_TEXT.TRADE_IN}>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label={QUOTE_TEXT.TRADE_IN_NAME}
            placeholder={QUOTE_TEXT.TRADE_IN_HINT}
            value={input.trade_in_name}
            onChange={({ target }) => onChange({ trade_in_name: target.value })}
          />
          {field({ key: 'trade_in_value', label: QUOTE_TEXT.TRADE_IN, unit: '$' })}
        </div>
      </Card>
      <Card title={QUOTE_TEXT.FINANCE}>
        <div className="grid gap-3 sm:grid-cols-2">
          {FINANCE_FIELDS.map(field)}
          <SelectField
            label={QUOTE_TEXT.FREQUENCY}
            options={FREQUENCY_OPTIONS}
            value={input.frequency}
            onChange={(frequency) => frequency && onChange({ frequency })}
          />
        </div>
      </Card>
    </>
  );
}
