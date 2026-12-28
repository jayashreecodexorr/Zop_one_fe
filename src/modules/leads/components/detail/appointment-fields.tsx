import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { VALIDATION_TEXT } from '@/shared/constants/validation.constants';
import type { AppointmentFieldsProps } from './lead-detail.types';
import { APPOINTMENT_PURPOSES, APPOINTMENT_TEXT } from './lead-flow.constants';

/** Purpose and time of an appointment. */
export function AppointmentFields({ values, isChecked, onChange }: AppointmentFieldsProps) {
  return (
    <>
      <SelectField
        label={APPOINTMENT_TEXT.PURPOSE}
        options={APPOINTMENT_PURPOSES}
        value={values.purpose}
        onChange={(purpose) => purpose && onChange({ purpose })}
      />
      <TextField
        type="datetime-local"
        label={APPOINTMENT_TEXT.STARTS_AT}
        value={values.starts_at}
        error={isChecked && !values.starts_at ? VALIDATION_TEXT.REQUIRED : undefined}
        onChange={({ target }) => onChange({ starts_at: target.value })}
      />
    </>
  );
}
