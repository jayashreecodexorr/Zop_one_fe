import { localDateTime } from '../../shared/utils/format-date';
import type { UpdateLeadDto } from './leads.types';

/** A time typed in the browser with its time zone, as the backend needs it. */
export const toUtc = (time: string): string => new Date(time).toISOString();

/** A time of the API as the value of a datetime-local field. */
export const toLocal = (time: string): string => localDateTime(new Date(time));

/** The body of PATCH /leads/:id with every time in it changed. */
export const withTimes = (body: UpdateLeadDto, change: (time: string) => string): UpdateLeadDto => {
  const { next_action: nextAction, appointment, showroom } = body;
  return {
    ...body,
    ...(body.be_back_at && { be_back_at: change(body.be_back_at) }),
    ...(nextAction && { next_action: { ...nextAction, due_at: change(nextAction.due_at) } }),
    ...(appointment && {
      appointment: {
        ...appointment,
        starts_at: change(appointment.starts_at),
        ...(appointment.ends_at && { ends_at: change(appointment.ends_at) }),
      },
    }),
    ...(showroom?.action === 'check_out' && {
      showroom: { ...showroom, call_back_at: change(showroom.call_back_at) },
    }),
  };
};
