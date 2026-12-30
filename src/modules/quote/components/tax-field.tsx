import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useCan } from '@/modules/auth';
import { Button } from '@/shared/components/ui/button';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { numberOf } from '@/shared/utils/display-value';
import { notify } from '@/shared/utils/notify';
import { useAddTaxProfileMutation, useGetTaxProfilesQuery } from '../quote.api';
import { QUOTE_TEXT as TEXT } from '../quote.constants';
import type { TaxFieldProps } from '../quote.types';

const NEW_TAX = { name: '', rate: '', has_trade_credit: true };

/** The taxes of the dealership; an admin can add a new one here. */
export function TaxField({ value, onChange }: TaxFieldProps) {
  const { data: taxes = [], isSuccess } = useGetTaxProfilesQuery();
  const canAdd = useCan('dealership.manage');
  const [addTax, { isLoading, error }] = useAddTaxProfileMutation();
  const [tax, setTax] = useState<typeof NEW_TAX>();
  const rate = tax ? numberOf(tax.rate) : null;

  const add = async () => {
    if (!tax || rate === null) return;
    const { data } = await addTax({
      name: tax.name.trim(),
      rate_percent: rate,
      has_trade_credit: tax.has_trade_credit,
    });
    if (!data) return;
    notify.success(TEXT.TAX_ADDED);
    onChange(data.id);
    setTax(undefined);
  };

  return (
    <div className="flex flex-col items-start gap-1.5 [&>div]:w-full">
      <SelectField
        label={TEXT.TAX_PROFILE}
        placeholder={TEXT.NO_TAX}
        options={taxes.map(({ id, name, rate_percent: percent }) => ({
          value: id,
          label: `${name} (${percent}%)`,
        }))}
        value={value}
        onChange={onChange}
      />
      {canAdd && (
        <Button variant="outline" size="sm" onClick={() => setTax(NEW_TAX)}>
          <Plus size={14} />
          {TEXT.ADD_TAX}
        </Button>
      )}
      {!canAdd && isSuccess && taxes.length === 0 && (
        <p className="text-muted text-xs">{TEXT.TAX_MISSING}</p>
      )}
      {tax && (
        <FormDialog
          title={TEXT.ADD_TAX}
          submitLabel={TEXT.ADD_TAX}
          error={error}
          isBusy={isLoading}
          isDisabled={!tax.name.trim() || rate === null || rate > 100}
          onSubmit={(event) => {
            event.preventDefault();
            void add();
          }}
          onClose={() => setTax(undefined)}
        >
          <TextField
            label={TEXT.TAX_NAME}
            isRequired
            value={tax.name}
            onChange={({ target }) => setTax({ ...tax, name: target.value })}
          />
          <TextField
            label={TEXT.TAX_RATE}
            isRequired
            inputMode="decimal"
            value={tax.rate}
            onChange={({ target }) => setTax({ ...tax, rate: target.value })}
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={tax.has_trade_credit}
              onChange={({ target }) => setTax({ ...tax, has_trade_credit: target.checked })}
              className="accent-primary size-4"
            />
            {TEXT.TRADE_CREDIT}
          </label>
        </FormDialog>
      )}
    </div>
  );
}
