import { useLeadOptions } from '@/modules/leads';
import { FileField } from '@/shared/components/ui/file-field';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { todayKey } from '@/shared/utils/format-date';
import { APPLICANT_LIMITS } from '../applicant-form.constants';
import { CREDIT_TEXT } from '../credit.constants';
import type { BureauFieldsProps } from './applicant-form.types';

const SCORES = [
  ['equifax_score', CREDIT_TEXT.EQUIFAX],
  ['transunion_score', CREDIT_TEXT.TRANSUNION],
] as const;

/** Scores, rating and the report of the bureaus. */
export function BureauFields({ form, errors, onChange }: BureauFieldsProps) {
  const { optionsOf } = useLeadOptions();

  return (
    <>
      {SCORES.map(([key, label]) => (
        <TextField
          key={key}
          label={label}
          inputMode="numeric"
          maxLength={APPLICANT_LIMITS.SCORE_LENGTH}
          value={form[key]}
          onChange={({ target }) => onChange({ [key]: target.value })}
          error={errors[key]}
        />
      ))}
      <SelectField
        label={CREDIT_TEXT.RATING}
        options={optionsOf('credit_rating', form.credit_rating)}
        value={form.credit_rating}
        onChange={(rating) => onChange({ credit_rating: rating })}
        placeholder={CREDIT_TEXT.RATING}
      />
      <TextField
        label={CREDIT_TEXT.REPORT_DATE}
        type="date"
        max={todayKey()}
        value={form.report_date}
        onChange={({ target }) => onChange({ report_date: target.value })}
        error={errors.report_date}
      />
      <FileField
        label={CREDIT_TEXT.REPORT_FILE}
        file={form.report_file}
        onChange={(file) => onChange({ report_file: file })}
      />
    </>
  );
}
