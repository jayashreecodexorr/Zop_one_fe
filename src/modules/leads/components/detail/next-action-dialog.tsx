import { CircleCheck } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { Tabs } from '@/shared/components/ui/tabs';
import { dayAt } from '@/shared/utils/format-date';
import { notify } from '@/shared/utils/notify';
import { useUpdateLeadMutation } from '../../leads.api';
import { toLocal } from '../../lead-times.utils';
import type { UpdateLeadDto } from '../../leads.types';
import { bookingOf, isEndWrong, newAppointment } from './appointment.utils';
import { AppointmentFields } from './appointment-fields';
import type { NextActionDialogProps, NextActionValues, NextChoice } from './lead-detail.types';
import { APPOINTMENT_TEXT, NEXT_ACTION_TEXT, NEXT_CHOICES } from './lead-flow.constants';
import { NextStepFields } from './next-step-fields';

const DriveQuestion = dynamic(() =>
  import('@/modules/vehicle-interest').then((file) => file.DriveQuestion),
);

const TITLES = {
  done: NEXT_ACTION_TEXT.DONE_TITLE,
  edit: NEXT_ACTION_TEXT.EDIT_TITLE,
  new: NEXT_ACTION_TEXT.SET,
} as const;

/** Editing starts with the current action; otherwise a call the next day at 10 AM. */
const startValues = ({ lead, mode }: Pick<NextActionDialogProps, 'lead' | 'mode'>) => {
  const current = mode === 'edit' ? lead.next_action : null;
  return {
    type: current?.type ?? 'call',
    title: current?.title ?? '',
    due_at: current ? toLocal(current.due_at) : dayAt(1, 10),
  } satisfies NextActionValues;
};

/**
 * Sets or edits the next action. Ticking one done asks what comes next: another action, an
 * appointment (its confirm call becomes the next action), or nothing for now.
 */
export function NextActionDialog({ lead, mode, onClose }: NextActionDialogProps) {
  const isDone = mode === 'done';
  const [values, setValues] = useState<NextActionValues>(() => startValues({ lead, mode }));
  const [choice, setChoice] = useState<NextChoice>(values.type);
  const [booking, setBooking] = useState(newAppointment);
  const [isAsking, setIsAsking] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [updateLead, { isLoading, error }] = useUpdateLeadMutation();
  const change = (patch: Partial<NextActionValues>) => setValues({ ...values, ...patch });

  const pick = (next: NextChoice) => {
    setChoice(next);
    if (next !== 'appointment' && next !== 'nothing') change({ type: next });
  };

  /** The body, or undefined while a field is missing. */
  const bodyOf = (): UpdateLeadDto | undefined => {
    if (choice === 'nothing') return { next_action_done: true, next_action: null };
    if (choice === 'appointment') {
      if (!booking.starts_at || isEndWrong(booking)) return undefined;
      return { next_action_done: true, appointment: bookingOf(booking, lead) };
    }
    if (!values.title.trim() || !values.due_at) return undefined;
    return { next_action_done: isDone, next_action: { ...values, title: values.title.trim() } };
  };

  if (isAsking) {
    return <DriveQuestion leadId={lead.id} startsAt={booking.starts_at} onClose={onClose} />;
  }
  return (
    <FormDialog
      title={TITLES[mode]}
      submitLabel={NEXT_ACTION_TEXT.SAVE}
      error={error}
      isBusy={isLoading}
      onSubmit={(event) => {
        event.preventDefault();
        setIsChecked(true);
        const body = bodyOf();
        if (!body) return;
        void updateLead({ id: lead.id, body }).then(({ data }) => {
          if (!data) return;
          notify.success(
            choice === 'appointment' ? APPOINTMENT_TEXT.BOOKED : NEXT_ACTION_TEXT.SAVED,
          );
          if (choice === 'appointment' && booking.appointment_type === 'test_drive')
            setIsAsking(true);
          else onClose();
        });
      }}
      onClose={onClose}
    >
      {isDone && (
        <>
          <p className="text-success flex items-center gap-1.5 font-medium">
            <CircleCheck size={16} className="shrink-0" />
            {NEXT_ACTION_TEXT.DONE} {lead.next_action?.title}
          </p>
          <div className="flex flex-col gap-1">
            <p className="text-muted text-xs">{NEXT_ACTION_TEXT.DONE_HINT}</p>
            <Tabs
              label={NEXT_ACTION_TEXT.NEXT_STEP}
              items={NEXT_CHOICES}
              value={choice}
              variant="chips"
              onChange={pick}
            />
          </div>
        </>
      )}
      {choice === 'appointment' && (
        <AppointmentFields
          values={booking}
          isChecked={isChecked}
          onChange={(patch) => setBooking({ ...booking, ...patch })}
        />
      )}
      {choice === 'nothing' && (
        <p className="text-muted text-xs">{NEXT_ACTION_TEXT.NOTHING_HINT}</p>
      )}
      {choice !== 'appointment' && choice !== 'nothing' && (
        <NextStepFields values={values} hasType={!isDone} isChecked={isChecked} onChange={change} />
      )}
    </FormDialog>
  );
}
