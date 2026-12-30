import { TextField } from '@/shared/components/ui/text-field';
import { APPLICANT_FORM_TEXT, APPLICANT_LIMITS } from '../applicant-form.constants';
import type { DurationFieldsProps } from './applicant-form.types';

/** Years and months next to each other. */
export function DurationFields({
  value,
  errors,
  isRequired = false,
  onChange,
}: DurationFieldsProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <TextField
        label={APPLICANT_FORM_TEXT.YEARS}
        inputMode="numeric"
        maxLength={APPLICANT_LIMITS.YEARS_LENGTH}
        value={value.years}
        onChange={({ target }) => onChange({ years: target.value })}
        error={errors.years}
        isRequired={isRequired}
      />
      <TextField
        label={APPLICANT_FORM_TEXT.MONTHS}
        inputMode="numeric"
        maxLength={APPLICANT_LIMITS.YEARS_LENGTH}
        value={value.months}
        onChange={({ target }) => onChange({ months: target.value })}
        error={errors.months}
      />
    </div>
  );
}
