import { useLeadOptions } from '@/modules/leads';
import { SelectField } from '@/shared/components/ui/select';
import { TextAreaField } from '@/shared/components/ui/text-area-field';
import { TextField } from '@/shared/components/ui/text-field';
import { TEXTAREA_MAX } from '@/shared/constants/validation.constants';
import { numberOf } from '@/shared/utils/display-value';
import { CREDIT_TEXT } from '../credit.constants';
import type { ApplicantFieldsProps } from './applicant-form.types';
import { FormSection } from './form-section';

export function IncomeFields({ form, errors, onChange }: ApplicantFieldsProps) {
  const { optionsOf } = useLeadOptions();

  return (
    <FormSection title={CREDIT_TEXT.INCOME}>
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField
          label={`${CREDIT_TEXT.GROSS} ($)`}
          inputMode="numeric"
          value={form.gross_monthly_income}
          onChange={({ target }) => onChange({ gross_monthly_income: target.value })}
        />
        <TextField
          label={`${CREDIT_TEXT.OTHER} ($)`}
          inputMode="numeric"
          value={form.other_monthly_income}
          onChange={({ target }) => onChange({ other_monthly_income: target.value })}
        />
        <TextField
          label={CREDIT_TEXT.SOURCE}
          value={form.other_income_description}
          onChange={({ target }) => onChange({ other_income_description: target.value })}
          error={errors.other_income_description}
          isRequired={Boolean(numberOf(form.other_monthly_income))}
        />
        <SelectField
          label={CREDIT_TEXT.PAY_FREQUENCY}
          options={optionsOf('pay_frequency', form.pay_frequency)}
          value={form.pay_frequency}
          onChange={(frequency) => onChange({ pay_frequency: frequency })}
          placeholder={CREDIT_TEXT.PAY_FREQUENCY}
        />
        <SelectField
          label={CREDIT_TEXT.VERIFICATION}
          options={optionsOf('income_verification', form.income_verification)}
          value={form.income_verification}
          onChange={(verification) =>
            verification && onChange({ income_verification: verification })
          }
          isRequired
        />
        <SelectField
          label={CREDIT_TEXT.PAYSTUBS}
          options={optionsOf('paystubs_available', form.paystubs_available)}
          value={form.paystubs_available}
          onChange={(answer) => onChange({ paystubs_available: answer })}
          placeholder={CREDIT_TEXT.PAYSTUBS}
        />
        <div className="sm:col-span-2">
          <TextAreaField
            label={CREDIT_TEXT.INCOME_COMMENTS}
            rows={2}
            maxLength={TEXTAREA_MAX}
            value={form.income_comments}
            onChange={({ target }) => onChange({ income_comments: target.value })}
          />
        </div>
      </div>
    </FormSection>
  );
}
