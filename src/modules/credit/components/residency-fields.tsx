import { useLeadOptions } from '@/modules/leads';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { hasPermit } from '../applicant-form.utils';
import { CREDIT_TEXT } from '../credit.constants';
import type { ApplicantFieldsProps } from './applicant-form.types';
import { DurationFields } from './duration-fields';
import { FormSection } from './form-section';

/** Status in Canada, when a permit ends, and how long the applicant has lived here. */
export function ResidencyFields({ form, errors, onChange }: ApplicantFieldsProps) {
  const { optionsOf } = useLeadOptions();

  return (
    <FormSection title={CREDIT_TEXT.RESIDENCY_TITLE}>
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField
          label={CREDIT_TEXT.RESIDENCY}
          options={optionsOf('residency_status', form.residency_status)}
          value={form.residency_status}
          onChange={(status) => onChange({ residency_status: status })}
          placeholder={CREDIT_TEXT.RESIDENCY}
        />
        {hasPermit(form) && (
          <TextField
            label={CREDIT_TEXT.PERMIT_EXPIRY}
            type="date"
            value={form.permit_expiry}
            onChange={({ target }) => onChange({ permit_expiry: target.value })}
          />
        )}
        <div role="group" aria-label={CREDIT_TEXT.TIME_IN_CANADA} className="flex flex-col gap-1.5">
          <p className="text-muted text-xs">{CREDIT_TEXT.TIME_IN_CANADA}</p>
          <DurationFields value={form} errors={errors} onChange={onChange} />
        </div>
      </div>
    </FormSection>
  );
}
