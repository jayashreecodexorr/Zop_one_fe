import { dayAt, localDateTime } from '@/shared/utils/format-date';
import type { BookAppointmentDto, LeadDetail } from '../../leads.types';
import type { AppointmentValues } from './lead-detail.types';

/** A move starts today: at the booked hour, or the next full hour once that one has passed. */
const movedStart = (startsAt: string): string =>
  dayAt(0, Math.max(new Date(startsAt).getHours(), new Date().getHours() + 1));

export const newAppointment = (): AppointmentValues => ({
  appointment_type: 'test_drive',
  starts_at: dayAt(1, 11),
  ends_at: '',
  host_id: '',
});

/** The booked appointment, moved with the same length and host; without one a new form. */
export const appointmentValuesOf = ({
  appointment,
  next_appointment: next,
}: LeadDetail): AppointmentValues => {
  if (!appointment) return newAppointment();
  const start = movedStart(appointment.starts_at);
  const length = next?.ends_at
    ? new Date(next.ends_at).getTime() - new Date(next.starts_at).getTime()
    : 0;
  return {
    appointment_type: next?.appointment_type ?? 'test_drive',
    starts_at: start,
    ends_at: length > 0 ? localDateTime(new Date(new Date(start).getTime() + length)) : '',
    host_id: next?.host?.id ?? '',
  };
};

export const isEndWrong = ({ starts_at: start, ends_at: end }: AppointmentValues): boolean =>
  end !== '' && end <= start;

/** A purpose somebody wrote stays while the type stays; otherwise it is the name of the type. */
export const bookingOf = (values: AppointmentValues, lead: LeadDetail): BookAppointmentDto => {
  const { appointment, next_appointment: next } = lead;
  const isSameType = next?.appointment_type === values.appointment_type;
  return {
    appointment_type: values.appointment_type,
    starts_at: values.starts_at,
    ends_at: values.ends_at || null,
    ...(values.host_id && { host_id: values.host_id }),
    ...(appointment && isSameType && { purpose: appointment.purpose }),
  };
};
