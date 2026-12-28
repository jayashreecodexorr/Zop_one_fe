import { useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { notify } from '@/shared/utils/notify';
import { useSaveApplicantMutation } from '../credit.api';
import {
  CREDIT_TEXT,
  HOUSING_OPTIONS,
  MARITAL_OPTIONS,
  RELATIONSHIP_OPTIONS,
  ROLE_OPTIONS,
} from '../credit.constants';
import type { ApplicantDto } from '../credit.types';
import type { ApplicantDialogProps, ApplicantForm } from './credit-props.types';
import { numberOf } from '@/shared/utils/display-value';
import { applicantFormOf } from '../credit.utils';

/** Edits an applicant, or adds a co-applicant or co-signer when none is given. */
export function ApplicantDialog({ lead_id: leadId, applicant, onClose }: ApplicantDialogProps) {
  const [form, setForm] = useState<ApplicantForm>(() => applicantFormOf(applicant));
  const [isChecked, setIsChecked] = useState(false);
  const [save, { isLoading, error }] = useSaveApplicantMutation();
  const isPrimary = applicant?.role === 'primary';
  const change = (patch: Partial<ApplicantForm>) =>
    setForm((current) => ({ ...current, ...patch }));
  const missing = (value: string) => (isChecked && !value.trim() ? ' ' : undefined);
  const needsRelationship = !isPrimary && !form.relationship;

  const submit = () => {
    setIsChecked(true);
    if (!form.first_name.trim() || !form.last_name.trim() || needsRelationship) return;
    const body: ApplicantDto = {
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      date_of_birth: form.date_of_birth || null,
      marital_status: form.marital_status || null,
      housing_status: form.housing_status || null,
      monthly_housing_payment: numberOf(form.monthly_housing_payment),
      gross_monthly_income: numberOf(form.gross_monthly_income),
      other_monthly_income: numberOf(form.other_monthly_income),
      other_income_description: form.other_income_description.trim() || null,
      ...(!isPrimary && form.relationship && { role: form.role, relationship: form.relationship }),
    };
    const args = applicant
      ? { lead_id: leadId, applicant_id: applicant.id, body }
      : { lead_id: leadId, body };
    void save(args).then(({ data }) => {
      if (!data) return;
      notify.success(CREDIT_TEXT.SAVED);
      onClose();
    });
  };

  return (
    <FormDialog
      title={applicant ? CREDIT_TEXT.EDIT_APPLICANT : CREDIT_TEXT.CO_APPLICANT_TITLE}
      submitLabel={CREDIT_TEXT.SAVE}
      error={error}
      isDisabled={isLoading}
      size="lg"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      onClose={onClose}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {!isPrimary && (
          <>
            <SelectField
              label={CREDIT_TEXT.ROLE}
              options={ROLE_OPTIONS}
              value={form.role}
              onChange={(role) => role && change({ role })}
              isRequired
            />
            <SelectField
              label={CREDIT_TEXT.RELATIONSHIP}
              options={RELATIONSHIP_OPTIONS}
              value={form.relationship}
              onChange={(relationship) => change({ relationship })}
              placeholder={CREDIT_TEXT.RELATIONSHIP}
              isRequired
            />
          </>
        )}
        <TextField
          label={CREDIT_TEXT.FIRST_NAME}
          value={form.first_name}
          onChange={({ target }) => change({ first_name: target.value })}
          error={missing(form.first_name)}
          required
        />
        <TextField
          label={CREDIT_TEXT.LAST_NAME}
          value={form.last_name}
          onChange={({ target }) => change({ last_name: target.value })}
          error={missing(form.last_name)}
          required
        />
        <TextField
          label={CREDIT_TEXT.DATE_OF_BIRTH}
          type="date"
          value={form.date_of_birth}
          onChange={({ target }) => change({ date_of_birth: target.value })}
        />
        <SelectField
          label={CREDIT_TEXT.MARITAL}
          options={MARITAL_OPTIONS}
          value={form.marital_status}
          onChange={(maritalStatus) => change({ marital_status: maritalStatus })}
          placeholder={CREDIT_TEXT.MARITAL}
        />
        <SelectField
          label={CREDIT_TEXT.RESIDENCE}
          options={HOUSING_OPTIONS}
          value={form.housing_status}
          onChange={(housingStatus) => change({ housing_status: housingStatus })}
          placeholder={CREDIT_TEXT.RESIDENCE}
        />
        <TextField
          label={`${CREDIT_TEXT.MONTHLY_HOUSING} ($)`}
          inputMode="numeric"
          value={form.monthly_housing_payment}
          onChange={({ target }) => change({ monthly_housing_payment: target.value })}
        />
        <TextField
          label={`${CREDIT_TEXT.GROSS} ($)`}
          inputMode="numeric"
          value={form.gross_monthly_income}
          onChange={({ target }) => change({ gross_monthly_income: target.value })}
        />
        <TextField
          label={`${CREDIT_TEXT.OTHER} ($)`}
          inputMode="numeric"
          value={form.other_monthly_income}
          onChange={({ target }) => change({ other_monthly_income: target.value })}
        />
        <TextField
          label={CREDIT_TEXT.SOURCE}
          value={form.other_income_description}
          onChange={({ target }) => change({ other_income_description: target.value })}
        />
      </div>
    </FormDialog>
  );
}
