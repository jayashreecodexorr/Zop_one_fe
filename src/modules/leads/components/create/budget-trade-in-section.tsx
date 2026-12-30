import { useLeadOptions } from '../../hooks/use-lead-options';
import { FormInput, FormSelect } from './form-field';
import { AMOUNT_FIELDS, CREATE_LEAD_TEXT, GOAL_LABELS } from './lead-create.constants';
import type { BudgetTradeInSectionProps } from './lead-create.types';
import { MoreDetails } from './more-details';
import { SectionCard } from './section-card';

/** What the customer wants to spend and the vehicle they trade in; every field is optional. */
export function BudgetTradeInSection({ values, field, onChange }: BudgetTradeInSectionProps) {
  const { optionsOf } = useLeadOptions();
  const biweekly = field('max_biweekly_budget');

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
          label={CREATE_LEAD_TEXT.FREQUENCY}
          options={optionsOf('payment_frequency', values.payment_frequency)}
          value={values.payment_frequency}
          onChange={(frequency) => frequency && onChange({ payment_frequency: frequency })}
        />
        <FormSelect
          label={CREATE_LEAD_TEXT.TIMEFRAME}
          placeholder={CREATE_LEAD_TEXT.NOT_KNOWN}
          options={optionsOf('timeframe', values.timeframe)}
          value={values.timeframe}
          onChange={(timeframe) => onChange({ timeframe })}
        />
        <FormSelect
          label={CREATE_LEAD_TEXT.HAS_TRADE}
          placeholder={CREATE_LEAD_TEXT.NOT_KNOWN}
          options={optionsOf('yes_no', values.has_trade)}
          value={values.has_trade}
          onChange={(answer) => onChange({ has_trade: answer })}
        />
      </div>
      {values.has_trade === 'yes' && (
        <div className="grid gap-x-4 gap-y-2.5 rounded-lg border border-line bg-slate-50 p-3 sm:grid-cols-2">
          <FormInput
            label={CREATE_LEAD_TEXT.TRADE_VEHICLE}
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
      <MoreDetails hasError={biweekly.error !== undefined}>
        <FormInput
          label={CREATE_LEAD_TEXT.BIWEEKLY}
          inputMode="numeric"
          prefix={CREATE_LEAD_TEXT.CURRENCY}
          {...biweekly}
        />
        <FormSelect
          label={CREATE_LEAD_TEXT.COSIGNER}
          placeholder={CREATE_LEAD_TEXT.NOT_KNOWN}
          options={optionsOf('yes_no', values.cosigner_available)}
          value={values.cosigner_available}
          onChange={(answer) => onChange({ cosigner_available: answer })}
        />
        <FormInput
          label={CREATE_LEAD_TEXT.STORE_VISIT}
          type="date"
          {...field('store_visit_date')}
        />
      </MoreDetails>
    </SectionCard>
  );
}
