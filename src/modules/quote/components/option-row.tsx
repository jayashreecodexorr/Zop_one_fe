import { Trash2 } from 'lucide-react';
import { useGetLendersQuery } from '@/modules/credit';
import { useLeadOptions } from '@/modules/leads';
import { DetailGrid } from '@/shared/components/ui/detail-grid';
import { IconButton } from '@/shared/components/ui/icon-button';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { amountOrDash } from '@/shared/utils/display-value';
import { formatAmount } from '@/shared/utils/format-currency';
import { FREQUENCY_UNITS, QUOTE_TEXT as TEXT } from '../quote.constants';
import type { OptionRowProps } from '../quote.types';

/** Lender, rate, term and how often the customer pays. */
export function OptionRow({
  option,
  saved,
  isSelected,
  onSelect,
  onChange,
  onRemove,
}: OptionRowProps) {
  const { optionsOf } = useLeadOptions();
  const { data: lenders = [] } = useGetLendersQuery();

  return (
    <li className="flex flex-col gap-2">
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField
          label={TEXT.RATE}
          isRequired
          inputMode="decimal"
          value={option.rate_percent}
          onChange={({ target }) => onChange({ rate_percent: target.value })}
        />
        <TextField
          label={TEXT.TERM}
          isRequired
          inputMode="numeric"
          value={option.term_months}
          onChange={({ target }) => onChange({ term_months: target.value })}
        />
        <SelectField
          label={TEXT.FREQUENCY}
          options={optionsOf('installment_frequency', option.frequency)}
          value={option.frequency}
          onChange={(frequency) => frequency && onChange({ frequency })}
        />
        <SelectField
          label={TEXT.LENDER}
          placeholder={TEXT.NO_LENDER}
          options={lenders.map(({ id, name }) => ({ value: id, label: name }))}
          value={option.lender_id}
          onChange={(id) => onChange({ lender_id: id })}
        />
        <SelectField
          label={TEXT.TERMS_SOURCE}
          options={optionsOf('terms_source', option.terms_source)}
          value={option.terms_source}
          onChange={(source) => source && onChange({ terms_source: source })}
        />
      </div>
      {saved && (
        <DetailGrid
          columns={3}
          items={[
            {
              label: TEXT.PAYMENT,
              value: `${formatAmount(saved.payment_amount)} ${TEXT.PER} ${FREQUENCY_UNITS[saved.frequency]}`,
            },
            { label: TEXT.PAYMENT_COUNT, value: saved.payment_count },
            { label: TEXT.FINAL_PAYMENT, value: amountOrDash(saved.final_payment) },
            { label: TEXT.TOTAL_PAYMENTS, value: amountOrDash(saved.total_payments) },
            { label: TEXT.BORROWING_COST, value: amountOrDash(saved.borrowing_cost) },
          ]}
        />
      )}
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="radio"
            name="payment-option"
            checked={isSelected}
            onChange={onSelect}
            className="accent-primary size-4"
          />
          {TEXT.CHOSEN}
        </label>
        <IconButton icon={Trash2} label={TEXT.REMOVE} iconSize={15} onClick={onRemove} />
      </div>
    </li>
  );
}
