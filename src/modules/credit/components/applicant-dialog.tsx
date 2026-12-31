import { useState, type FormEvent } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { notify } from '@/shared/utils/notify';
import { CREDIT_ERRORS } from '../applicant-form.constants';
import { applicantBodyOf, applicantErrors, applicantFormOf } from '../applicant-form.utils';
import { useSaveApplicantMutation } from '../credit.api';
import { CREDIT_TEXT } from '../credit.constants';
import type { ApplicantForm } from './applicant-form.types';
import type { ApplicantDialogProps } from './credit-props.types';
import { IncomeFields } from './income-fields';
import { PersonalFields } from './personal-fields';
import { ResidencyFields } from './residency-fields';

const INVALID = '[aria-invalid="true"], [data-invalid]';

/** Edits an applicant, or adds a co-applicant or co-signer when none is given. */
export function ApplicantDialog({ lead_id: leadId, applicant, onClose }: ApplicantDialogProps) {
  const [form, setForm] = useState<ApplicantForm>(() => applicantFormOf(applicant));
  const [isChecked, setIsChecked] = useState(false);
  const [save, { isLoading, error }] = useSaveApplicantMutation();
  const errors = isChecked ? applicantErrors(form, applicant) : {};
  const hasErrors = Object.keys(errors).length > 0;
  const change = (patch: Partial<ApplicantForm>) =>
    setForm((current) => ({ ...current, ...patch }));

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const element = event.currentTarget;
    setIsChecked(true);
    if (Object.keys(applicantErrors(form, applicant)).length > 0) {
      // The form is long: shows the first field to correct once its error is on screen
      requestAnimationFrame(() =>
        element.querySelector(INVALID)?.scrollIntoView({ block: 'center' }),
      );
      return;
    }
    const body = applicantBodyOf(form, applicant?.role === 'primary');
    void save({ lead_id: leadId, ...(applicant && { applicant_id: applicant.id }), body }).then(
      ({ data }) => {
        if (!data) return;
        notify.success(CREDIT_TEXT.SAVED);
        onClose();
      },
    );
  };

  const fields = { form, errors, onChange: change };
  return (
    <FormDialog
      title={applicant ? CREDIT_TEXT.EDIT_APPLICANT : CREDIT_TEXT.CO_APPLICANT_TITLE}
      submitLabel={CREDIT_TEXT.SAVE}
      error={hasErrors ? { message: CREDIT_ERRORS.CHECK } : error}
      isBusy={isLoading}
      size="lg"
      onSubmit={submit}
      onClose={onClose}
    >
      <PersonalFields {...fields} applicant={applicant} />
      <ResidencyFields {...fields} />
      <IncomeFields {...fields} />
    </FormDialog>
  );
}
