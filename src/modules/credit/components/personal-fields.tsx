import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import {
  APPLICANT_FORM_TEXT as TEXT,
  APPLICANT_LIMITS,
  PROVINCE_OPTIONS,
  SIN_LENGTH,
} from '../applicant-form.constants';
import {
  CREDIT_TEXT,
  HOUSING_OPTIONS,
  MARITAL_OPTIONS,
  RELATIONSHIP_OPTIONS,
  ROLE_OPTIONS,
} from '../credit.constants';
import type { PersonalFieldsProps } from './applicant-form.types';
import { FormSection, SelectError } from './form-section';

/** Name, birth date, licence, SIN and home payment. */
export function PersonalFields({ form, errors, applicant, onChange }: PersonalFieldsProps) {
  /** The saved number stays masked; typing a new one replaces it. */
  const savedHint = (masked: string | null | undefined) =>
    masked && <p className="text-muted text-xs">{`${TEXT.SAVED} ${masked}. ${TEXT.KEEP}`}</p>;

  return (
    <FormSection title={CREDIT_TEXT.APPLICANT}>
      <div className="grid gap-3 sm:grid-cols-2">
        {applicant?.role !== 'primary' && (
          <>
            <SelectField
              label={CREDIT_TEXT.ROLE}
              options={ROLE_OPTIONS}
              value={form.role}
              onChange={(role) => role && onChange({ role })}
              isRequired
            />
            <SelectError message={errors.relationship}>
              <SelectField
                label={CREDIT_TEXT.RELATIONSHIP}
                options={RELATIONSHIP_OPTIONS}
                value={form.relationship}
                onChange={(relationship) => onChange({ relationship })}
                placeholder={CREDIT_TEXT.RELATIONSHIP}
                isRequired
              />
            </SelectError>
          </>
        )}
        <TextField
          label={CREDIT_TEXT.FIRST_NAME}
          value={form.first_name}
          onChange={({ target }) => onChange({ first_name: target.value })}
          error={errors.first_name}
          isRequired
        />
        <TextField
          label={CREDIT_TEXT.LAST_NAME}
          value={form.last_name}
          onChange={({ target }) => onChange({ last_name: target.value })}
          error={errors.last_name}
          isRequired
        />
        <TextField
          label={CREDIT_TEXT.DATE_OF_BIRTH}
          type="date"
          value={form.date_of_birth}
          onChange={({ target }) => onChange({ date_of_birth: target.value })}
          error={errors.date_of_birth}
        />
        <SelectField
          label={CREDIT_TEXT.MARITAL}
          options={MARITAL_OPTIONS}
          value={form.marital_status}
          onChange={(maritalStatus) => onChange({ marital_status: maritalStatus })}
          placeholder={CREDIT_TEXT.MARITAL}
        />
        <div className="flex flex-col gap-1.5">
          <TextField
            label={CREDIT_TEXT.LICENCE}
            autoComplete="off"
            maxLength={APPLICANT_LIMITS.LICENCE}
            value={form.licence_number}
            onChange={({ target }) => onChange({ licence_number: target.value })}
          />
          {savedHint(applicant?.licence_number)}
        </div>
        <div className="flex flex-col gap-1.5">
          <TextField
            label={CREDIT_TEXT.SIN}
            type="tel"
            autoComplete="off"
            maxLength={SIN_LENGTH}
            value={form.sin}
            onChange={({ target }) => onChange({ sin: target.value })}
            error={errors.sin}
          />
          {savedHint(applicant?.sin)}
        </div>
        <SelectField
          label={TEXT.LICENCE_PROVINCE}
          options={PROVINCE_OPTIONS}
          value={form.licence_province}
          onChange={(province) => onChange({ licence_province: province })}
          placeholder={TEXT.LICENCE_PROVINCE}
        />
        <TextField
          label={CREDIT_TEXT.LICENCE_EXPIRY}
          type="date"
          value={form.licence_expiry}
          onChange={({ target }) => onChange({ licence_expiry: target.value })}
          error={errors.licence_expiry}
        />
        <SelectField
          label={CREDIT_TEXT.RESIDENCE}
          options={HOUSING_OPTIONS}
          value={form.housing_status}
          onChange={(housingStatus) => onChange({ housing_status: housingStatus })}
          placeholder={CREDIT_TEXT.RESIDENCE}
        />
        <TextField
          label={`${CREDIT_TEXT.MONTHLY_HOUSING} ($)`}
          inputMode="numeric"
          value={form.monthly_housing_payment}
          onChange={({ target }) => onChange({ monthly_housing_payment: target.value })}
        />
      </div>
    </FormSection>
  );
}
