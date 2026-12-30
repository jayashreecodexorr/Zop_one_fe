import { SearchSelectField } from '@/shared/components/ui/search-select';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { VALIDATION_TEXT } from '@/shared/constants/validation.constants';
import { useLeadOptions } from '../../hooks/use-lead-options';
import { usePeople } from '../../hooks/use-people';
import { isEndWrong } from './appointment.utils';
import type { AppointmentFieldsProps } from './lead-detail.types';
import { APPOINTMENT_TEXT } from './lead-flow.constants';

/** Type, time and host of an appointment. */
export function AppointmentFields({ values, host, isChecked, onChange }: AppointmentFieldsProps) {
  const { optionsOf } = useLeadOptions();
  const { options: people } = usePeople(host ? [host] : []);

  return (
    <>
      <SelectField
        label={APPOINTMENT_TEXT.TYPE}
        options={optionsOf('appointment_type', values.appointment_type)}
        value={values.appointment_type}
        onChange={(type) => type && onChange({ appointment_type: type })}
      />
      <TextField
        type="datetime-local"
        label={APPOINTMENT_TEXT.STARTS_AT}
        value={values.starts_at}
        error={isChecked && !values.starts_at ? VALIDATION_TEXT.REQUIRED : undefined}
        onChange={({ target }) => onChange({ starts_at: target.value })}
      />
      <TextField
        type="datetime-local"
        label={APPOINTMENT_TEXT.ENDS_AT}
        value={values.ends_at}
        error={isChecked && isEndWrong(values) ? APPOINTMENT_TEXT.END_FIRST : undefined}
        onChange={({ target }) => onChange({ ends_at: target.value })}
      />
      <SearchSelectField
        label={APPOINTMENT_TEXT.HOST}
        placeholder={APPOINTMENT_TEXT.HOST_AUTO}
        options={people}
        value={values.host_id}
        onChange={(id) => onChange({ host_id: id })}
      />
    </>
  );
}
