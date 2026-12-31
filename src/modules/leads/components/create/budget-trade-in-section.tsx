import { useLeadOptions } from '../../hooks/use-lead-options';
import { FormInput, FormSelect } from './form-field';
import { FormSection } from './form-section';
import { AMOUNT_FIELDS, CREATE_LEAD_TEXT } from './lead-create.constants';
import type { LeadValuesProps } from './lead-create.types';
import { Segmented } from './segmented';

const MONEY = { inputMode: 'numeric', prefix: CREATE_LEAD_TEXT.CURRENCY } as const;

/** How the customer wants to pay, and the vehicle they trade in. */
export function BudgetTradeInSection({ values, field, onChange }: LeadValuesProps) {
  const { optionsOf } = useLeadOptions();

  return (
    <FormSection title={CREATE_LEAD_TEXT.BUDGET}>
      <Segmented
        label={CREATE_LEAD_TEXT.PURCHASE}
        options={optionsOf('purchase_type', values.purchase_type)}
        value={values.purchase_type}
        onChange={(type) => type && onChange({ purchase_type: type })}
      />
      <FormSelect
        label={CREATE_LEAD_TEXT.TIMEFRAME}
        placeholder={CREATE_LEAD_TEXT.NOT_KNOWN}
        options={optionsOf('timeframe', values.timeframe)}
        value={values.timeframe}
        onChange={(timeframe) => onChange({ timeframe })}
      />
      {AMOUNT_FIELDS.map(({ key, label }) => (
        <FormInput key={key} label={label} {...MONEY} {...field(key)} />
      ))}
      <FormSelect
        label={CREATE_LEAD_TEXT.FREQUENCY}
        placeholder={CREATE_LEAD_TEXT.NOT_KNOWN}
        isRequired={values.payment_goal.trim() !== ''}
        options={optionsOf('payment_frequency', values.payment_frequency)}
        value={values.payment_frequency}
        error={field('payment_frequency').error}
        onChange={(frequency) => onChange({ payment_frequency: frequency })}
      />
      <FormInput label={CREATE_LEAD_TEXT.BIWEEKLY} {...MONEY} {...field('max_biweekly_budget')} />
      <FormInput label={CREATE_LEAD_TEXT.STORE_VISIT} type="date" {...field('store_visit_date')} />
      <Segmented
        label={CREATE_LEAD_TEXT.HAS_TRADE}
        options={optionsOf('yes_no', values.has_trade)}
        value={values.has_trade}
        onChange={(answer) => onChange({ has_trade: answer })}
      />
      <Segmented
        label={CREATE_LEAD_TEXT.COSIGNER}
        options={optionsOf('yes_no', values.cosigner_available)}
        value={values.cosigner_available}
        onChange={(answer) => onChange({ cosigner_available: answer })}
      />
      {values.has_trade === 'yes' && (
        <>
          <FormInput
            label={CREATE_LEAD_TEXT.TRADE_VEHICLE}
            placeholder={CREATE_LEAD_TEXT.TRADE_VEHICLE_PLACEHOLDER}
            {...field('tradeVehicle')}
          />
          <FormInput label={CREATE_LEAD_TEXT.TRADE_VALUE} {...MONEY} {...field('tradeValue')} />
          <FormInput label={CREATE_LEAD_TEXT.TRADE_PAYOFF} {...MONEY} {...field('tradePayoff')} />
        </>
      )}
    </FormSection>
  );
}
