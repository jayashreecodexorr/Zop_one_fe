import { useState } from 'react';
import { useGetLeadQuery, useLeadOptions, usePeople } from '@/modules/leads';
import { FormDialog } from '@/shared/components/ui/form';
import { SearchSelectField } from '@/shared/components/ui/search-select';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { formatDateTime, localDateTime } from '@/shared/utils/format-date';
import { notify } from '@/shared/utils/notify';
import { useScheduleTestDriveMutation, useUpdateTestDriveMutation } from '../vehicle-interest.api';
import { VEHICLE_INTEREST_TEXT as TEXT } from '../vehicle-interest.constants';
import type { TestDriveDialogProps } from './vehicle-interest-props.types';

/** Books a test drive of the vehicle with an employee, or moves the booked `drive`. */
export function TestDriveDialog({
  vehicle,
  choices,
  drive,
  startsAt = '',
  onClose,
}: TestDriveDialogProps) {
  const [vehicleId, setVehicleId] = useState(vehicle.id);
  const [when, setWhen] = useState(() =>
    drive?.scheduled_at ? localDateTime(new Date(drive.scheduled_at)) : startsAt,
  );
  const { labelOf } = useLeadOptions();
  const { data: lead } = useGetLeadQuery(vehicle.lead_id);
  const appointment = lead?.next_appointment;
  const [appointmentId, setAppointmentId] = useState(drive?.appointment_id ?? '');
  const isLinked = Boolean(appointment && appointmentId === appointment.id);
  const [employeeId, setEmployeeId] = useState(drive?.employee_id ?? '');
  const { options: people } = usePeople(
    drive ? [{ id: drive.employee_id, name: drive.employee_name, title: '' }] : [],
  );
  const [schedule, booking] = useScheduleTestDriveMutation();
  const [updateDrive, moving] = useUpdateTestDriveMutation();
  const { isLoading, error } = drive ? moving : booking;

  return (
    <FormDialog
      title={drive ? TEXT.RESCHEDULE_TITLE : TEXT.SCHEDULE_TITLE}
      submitLabel={drive ? TEXT.RESCHEDULE : TEXT.SCHEDULE}
      error={error}
      isBusy={isLoading}
      isDisabled={!when}
      onSubmit={(event) => {
        event.preventDefault();
        const body = {
          scheduled_at: new Date(when).toISOString(),
          appointment_id: appointmentId || null,
          ...(employeeId && { employee_id: employeeId }),
        };
        const saving = drive
          ? updateDrive({ id: drive.id, body })
          : schedule({ id: vehicleId, body });
        void saving.then(({ data }) => {
          if (!data) return;
          notify.success(drive ? TEXT.RESCHEDULED : TEXT.SCHEDULED);
          onClose();
        });
      }}
      onClose={onClose}
    >
      <p className="text-muted text-xs">{drive ? TEXT.RESCHEDULE_HINT : TEXT.SCHEDULE_HINT}</p>
      {choices && (
        <SelectField
          label={TEXT.VEHICLE}
          options={choices.map(({ id, name }) => ({ value: id, label: name }))}
          value={vehicleId}
          onChange={(id) => id && setVehicleId(id)}
        />
      )}
      {appointment && (
        <SelectField
          label={TEXT.APPOINTMENT}
          placeholder={TEXT.NO_APPOINTMENT}
          options={[
            {
              value: appointment.id,
              label: `${labelOf('appointment_type', appointment.appointment_type)} · ${formatDateTime(appointment.starts_at)}`,
            },
          ]}
          value={appointmentId}
          onChange={(id) => {
            setAppointmentId(id);
            // The drive is at the time of its appointment
            if (id) setWhen(localDateTime(new Date(appointment.starts_at)));
          }}
        />
      )}
      <TextField
        label={TEXT.WHEN}
        disabled={isLinked}
        type="datetime-local"
        required
        value={when}
        onChange={({ target }) => setWhen(target.value)}
      />
      <SearchSelectField
        label={TEXT.EMPLOYEE}
        placeholder={TEXT.EMPLOYEE_ME}
        options={people}
        value={employeeId}
        onChange={setEmployeeId}
      />
    </FormDialog>
  );
}
