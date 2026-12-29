import { Switch } from '@/shared/components/ui/switch';
import { TIMEFRAME_OPTIONS } from '../../lead-profile.constants';
import { FormField, FormInput, FormSelect } from './form-field';
import { AMOUNT_FIELDS, CREATE_LEAD_TEXT, GOAL_LABELS } from './lead-create.constants';
import type { BudgetTradeInSectionProps } from './lead-create.types';
import { SectionCard } from './section-card';

/** What the customer wants to spend and the vehicle they trade in; every field is optional. */
export function BudgetTradeInSection({
  values,
  field,
  onChange,
  hasTradeIn,
  onToggle,
}: BudgetTradeInSectionProps) {
  return (
    <SectionCard number={5} title={CREATE_LEAD_TEXT.BUDGET} meta={CREATE_LEAD_TEXT.OPTIONAL}>
      <div className="grid gap-x-4 gap-y-2.5 sm:grid-cols-2">
        {AMOUNT_FIELDS.map(({ key, label }) => (
          <FormInput
            key={key}
            label={key === 'payment_goal' ? GOAL_LABELS[values.payment_frequency] : label}
            inputMode="numeric"
            prefix={CREATE_LEAD_TEXT.CURRENCY}
            {...field(key)}
          />
        ))}
        <FormSelect
          label={CREATE_LEAD_TEXT.TIMEFRAME}
          placeholder={CREATE_LEAD_TEXT.NOT_KNOWN}
          options={TIMEFRAME_OPTIONS}
          value={values.timeframe}
          onChange={(timeframe) => onChange({ timeframe })}
        />
        <FormField label={CREATE_LEAD_TEXT.HAS_TRADE}>
          <span className="flex h-9 items-center justify-between rounded-lg border border-line bg-white px-3 text-sm">
            {hasTradeIn ? CREATE_LEAD_TEXT.YES : CREATE_LEAD_TEXT.NO}
            <Switch label={CREATE_LEAD_TEXT.HAS_TRADE} isOn={hasTradeIn} onChange={onToggle} />
          </span>
        </FormField>
      </div>
      {hasTradeIn && (
        <div className="grid gap-x-4 gap-y-2.5 rounded-lg border border-line bg-slate-50 p-3 sm:grid-cols-2">
          <FormInput
            label={CREATE_LEAD_TEXT.TRADE_VEHICLE}
            isRequired
            placeholder={CREATE_LEAD_TEXT.TRADE_VEHICLE_PLACEHOLDER}
            className="sm:col-span-2"
            {...field('tradeVehicle')}
          />
          <FormInput
            label={CREATE_LEAD_TEXT.TRADE_VALUE}
            inputMode="numeric"
            prefix={CREATE_LEAD_TEXT.CURRENCY}
            {...field('tradeValue')}
          />
          <FormInput
            label={CREATE_LEAD_TEXT.TRADE_PAYOFF}
            inputMode="numeric"
            prefix={CREATE_LEAD_TEXT.CURRENCY}
            {...field('tradePayoff')}
          />
        </div>
      )}
    </SectionCard>
  );
}
