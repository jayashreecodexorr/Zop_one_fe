import { TextField } from '@/shared/components/ui/text-field';
import { numberOf } from '@/shared/utils/display-value';
import { CREDIT_TEXT } from '../credit.constants';
import type { ApplicantFieldsProps } from './applicant-form.types';
import { FormSection } from './form-section';

export function IncomeFields({ form, errors, onChange }: ApplicantFieldsProps) {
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
      </div>
    </FormSection>
  );
}
