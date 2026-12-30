import { useLeadOptions } from '@/modules/leads';
import { Card } from '@/shared/components/ui/card';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { todayKey } from '@/shared/utils/format-date';
import { QUOTE_TEXT as TEXT } from '../quote.constants';
import type { QuoteSectionProps } from '../quote.types';
import { TaxField } from './tax-field';

export function PriceSection({ form, onChange }: QuoteSectionProps) {
  const { optionsOf } = useLeadOptions();

  return (
    <Card title={TEXT.PRICE}>
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField
          label={TEXT.PURCHASE}
          options={optionsOf('purchase_type').filter(
            ({ value }) => value === 'cash' || value === 'finance',
          )}
          value={form.purchase_type}
          onChange={(type) => {
            if (type === 'cash' || type === 'finance') onChange({ purchase_type: type });
          }}
        />
        <TextField
          label={TEXT.SELLING_PRICE}
          isRequired
          inputMode="decimal"
          value={form.selling_price}
          onChange={({ target }) => onChange({ selling_price: target.value })}
        />
        <TaxField value={form.tax_profile_id} onChange={(id) => onChange({ tax_profile_id: id })} />
        <TextField
          label={TEXT.LICENSING}
          inputMode="decimal"
          value={form.licensing}
          onChange={({ target }) => onChange({ licensing: target.value })}
        />
        <TextField
          label={TEXT.EXPIRES}
          type="date"
          min={todayKey()}
          value={form.expires_on}
          onChange={({ target }) => onChange({ expires_on: target.value })}
        />
      </div>
    </Card>
  );
}
