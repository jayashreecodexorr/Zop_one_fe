import { useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { dayAt } from '@/shared/utils/format-date';
import { notify } from '@/shared/utils/notify';
import { useUpdateLeadMutation } from '../../leads.api';
import type { BookAppointmentDto } from '../../leads.types';
import { AppointmentFields } from './appointment-fields';
import type { LeadDialogProps } from './lead-detail.types';
import { APPOINTMENT_TEXT } from './lead-flow.constants';

/** A move starts today: at the booked hour, or the next full hour once that one has passed. */
const rescheduleStart = (startsAt: string): string =>
  dayAt(0, Math.max(new Date(startsAt).getHours(), new Date().getHours() + 1));

/** Books an appointment, or moves the booked one to a new time. */
export function AppointmentDialog({ lead, onClose }: LeadDialogProps) {
  const booked = lead.appointment;
  const [values, setValues] = useState<BookAppointmentDto>(() => ({
    purpose: booked?.purpose ?? 'Test Drive',
    starts_at: booked ? rescheduleStart(booked.starts_at) : dayAt(1, 11),
  }));
  const [isChecked, setIsChecked] = useState(false);
  const [updateLead, { isLoading, error }] = useUpdateLeadMutation();
  const title = booked ? APPOINTMENT_TEXT.RESCHEDULE : APPOINTMENT_TEXT.BOOK;

  return (
    <FormDialog
      title={title}
      submitLabel={title}
      error={error}
      isDisabled={isLoading}
      onSubmit={(event) => {
        event.preventDefault();
        setIsChecked(true);
        if (!values.starts_at) return;
        void updateLead({ id: lead.id, body: { appointment: values } }).then(({ data }) => {
          if (!data) return;
          notify.success(APPOINTMENT_TEXT.BOOKED);
          onClose();
        });
      }}
      onClose={onClose}
    >
      <p className="text-muted text-xs">{APPOINTMENT_TEXT.CONFIRM_HINT}</p>
      <AppointmentFields
        values={values}
        isChecked={isChecked}
        onChange={(patch) => setValues({ ...values, ...patch })}
      />
    </FormDialog>
  );
}
