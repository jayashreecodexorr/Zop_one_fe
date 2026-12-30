import { Trash2 } from 'lucide-react';
import { useRef } from 'react';
import { useAddOption, useLeadOptions } from '@/modules/leads';
import { IconButton } from '@/shared/components/ui/icon-button';
import { SearchSelectField } from '@/shared/components/ui/search-select';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { QUOTE_TEXT as TEXT } from '../quote.constants';
import type { LineRowProps } from '../quote.types';

/** One product from the dealership's own list, or one fee typed for this worksheet. */
export function LineRow({ line, onChange, onRemove }: LineRowProps) {
  const { optionsOf } = useLeadOptions();
  const addProduct = useAddOption('product');
  // The list of this render does not have a name that was just added
  const added = useRef('');
  const products = optionsOf('product', line.product_id);

  return (
    <li className="flex flex-col gap-2">
      <div className="grid gap-3 sm:grid-cols-2">
        {line.charge_type === 'product' ? (
          <>
            <SelectField
              label={TEXT.CATEGORY}
              placeholder={TEXT.CATEGORY}
              options={optionsOf('product_category', line.category)}
              value={line.category}
              onChange={(category) => onChange({ category })}
            />
            <SearchSelectField
              label={TEXT.PRODUCT}
              placeholder={TEXT.PRODUCT}
              isRequired
              options={products}
              value={line.product_id ?? ''}
              onChange={(id) =>
                onChange({
                  product_id: id || null,
                  label: products.find(({ value }) => value === id)?.label ?? added.current,
                })
              }
              onAdd={(name) => {
                added.current = name;
                return addProduct(name);
              }}
            />
          </>
        ) : (
          <TextField
            label={TEXT.FEE}
            isRequired
            value={line.label}
            onChange={({ target }) => onChange({ label: target.value })}
          />
        )}
        <TextField
          label={TEXT.AMOUNT}
          isRequired={line.is_selected}
          inputMode="decimal"
          value={line.amount}
          onChange={({ target }) => onChange({ amount: target.value })}
        />
        <SelectField
          label={TEXT.LINE_TAX}
          options={optionsOf('tax_code', line.tax_code)}
          value={line.tax_code}
          onChange={(code) => code && onChange({ tax_code: code })}
        />
      </div>
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={line.is_selected}
            onChange={({ target }) => onChange({ is_selected: target.checked })}
            className="accent-primary size-4"
          />
          {TEXT.INCLUDED}
        </label>
        <IconButton
          icon={Trash2}
          label={`${TEXT.REMOVE} ${line.label}`.trim()}
          iconSize={15}
          onClick={onRemove}
        />
      </div>
    </li>
  );
}
