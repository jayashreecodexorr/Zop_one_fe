import { useState } from 'react';
import { useLeadOptions } from '@/modules/leads';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { APPLICANT_FORM_TEXT as TEXT, NO_EMPLOYER } from '../applicant-form.constants';
import { jobErrors } from '../applicant-rows.utils';
import { CREDIT_TEXT } from '../credit.constants';
import type { JobForm, RowDialogProps } from './applicant-form.types';
import { DurationFields } from './duration-fields';
import { FormSection, SelectError } from './form-section';
import { PlaceFields } from './place-fields';

/** Adds or changes one job of the applicant. */
export function JobDialog({
  row,
  isNew,
  isLoading,
  error,
  onSave,
  onClose,
}: RowDialogProps<JobForm>) {
  const [form, setForm] = useState(row);
  const { optionsOf } = useLeadOptions();
  const [isChecked, setIsChecked] = useState(false);
  const errors = isChecked ? jobErrors(form) : {};
  const change = (patch: Partial<JobForm>) => setForm((current) => ({ ...current, ...patch }));

  return (
    <FormDialog
      title={isNew ? TEXT.ADD_JOB : TEXT.EDIT_JOB}
      submitLabel={CREDIT_TEXT.SAVE}
      error={error}
      isBusy={isLoading}
      size="lg"
      onSubmit={(event) => {
        event.preventDefault();
        setIsChecked(true);
        if (Object.keys(jobErrors(form)).length === 0) onSave(form);
      }}
      onClose={onClose}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField
          label={TEXT.ADDRESS_TYPE}
          options={optionsOf('employment_period', form.period)}
          value={form.period}
          onChange={(period) => period && change({ period })}
          isRequired
        />
        <SelectError message={errors.employment_type}>
          <SelectField
            label={TEXT.EMPLOYMENT_TYPE}
            options={optionsOf('employment_type', form.employment_type)}
            value={form.employment_type}
            onChange={(type) => change({ employment_type: type })}
            placeholder={TEXT.EMPLOYMENT_TYPE}
            isRequired
          />
        </SelectError>
        <TextField
          label={TEXT.EMPLOYER}
          value={form.employer_name}
          onChange={({ target }) => change({ employer_name: target.value })}
          error={errors.employer_name}
          isRequired={!form.employment_type || !NO_EMPLOYER.includes(form.employment_type)}
        />
        <TextField
          label={TEXT.OCCUPATION}
          value={form.occupation}
          onChange={({ target }) => change({ occupation: target.value })}
        />
        <TextField
          label={TEXT.EMPLOYER_PHONE}
          type="tel"
          value={form.employer_phone}
          onChange={({ target }) => change({ employer_phone: target.value })}
          error={errors.employer_phone}
        />
        <DurationFields value={form} errors={errors} onChange={change} />
      </div>
      <FormSection title={TEXT.EMPLOYER_ADDRESS}>
        <div className="grid gap-3 sm:grid-cols-2">
          <PlaceFields value={form} errors={errors} onChange={change} isRequired={false} />
        </div>
      </FormSection>
    </FormDialog>
  );
}
