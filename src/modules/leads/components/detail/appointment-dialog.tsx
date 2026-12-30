import dynamic from 'next/dynamic';
import { useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { notify } from '@/shared/utils/notify';
import { useUpdateLeadMutation } from '../../leads.api';
import { appointmentValuesOf, bookingOf, isEndWrong } from './appointment.utils';
import { AppointmentFields } from './appointment-fields';
import type { LeadDialogProps } from './lead-detail.types';
import { APPOINTMENT_TEXT } from './lead-flow.constants';

const DriveQuestion = dynamic(() =>
  import('@/modules/vehicle-interest').then((file) => file.DriveQuestion),
);

/** Books an appointment, or moves the booked one. For a test drive it then asks to book the vehicle. */
export function AppointmentDialog({ lead, onClose }: LeadDialogProps) {
  const booked = lead.appointment;
  const [values, setValues] = useState(() => appointmentValuesOf(lead));
  const [isAsking, setIsAsking] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [updateLead, { isLoading, error }] = useUpdateLeadMutation();
  const title = booked ? APPOINTMENT_TEXT.RESCHEDULE : APPOINTMENT_TEXT.BOOK;

  if (isAsking) {
    return <DriveQuestion leadId={lead.id} startsAt={values.starts_at} onClose={onClose} />;
  }
  return (
    <FormDialog
      title={title}
      submitLabel={title}
      error={error}
      isBusy={isLoading}
      onSubmit={(event) => {
        event.preventDefault();
        setIsChecked(true);
        if (!values.starts_at || isEndWrong(values)) return;
        const appointment = bookingOf(values, lead);
        void updateLead({ id: lead.id, body: { appointment } }).then(({ data }) => {
          if (!data) return;
          notify.success(APPOINTMENT_TEXT.BOOKED);
          if (values.appointment_type === 'test_drive') setIsAsking(true);
          else onClose();
        });
      }}
      onClose={onClose}
    >
      <p className="text-muted text-xs">{APPOINTMENT_TEXT.CONFIRM_HINT}</p>
      <AppointmentFields
        values={values}
        host={lead.next_appointment?.host}
        isChecked={isChecked}
        onChange={(patch) => setValues({ ...values, ...patch })}
      />
    </FormDialog>
  );
}
