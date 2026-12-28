import { skipToken } from '@reduxjs/toolkit/query';
import { useState } from 'react';
import { useCan } from '@/modules/auth';
import {
  AppointmentDialog,
  CheckOutDialog,
  useGetLeadQuery,
  useUpdateLeadMutation,
} from '@/modules/leads';
import { Badge } from '@/shared/components/ui/badge';
import { Button, ButtonLink } from '@/shared/components/ui/button';
import { Dialog } from '@/shared/components/ui/dialog';
import { leadPath, ROUTES } from '@/shared/constants/routes.constants';
import { formatLongDateTime } from '@/shared/utils/format-date';
import { notify } from '@/shared/utils/notify';
import {
  APPOINTMENT_STATES,
  APPOINTMENT_TYPES,
  APPOINTMENTS_TEXT,
} from '../appointments.constants';
import type { AppointmentDetailProps } from '../appointments.types';
import type { AppointmentChange } from '@/modules/leads';

/** The appointment card: confirm, reschedule, no show, cancel and check in live here, not in Next Action. */
export function AppointmentDetailDialog({ appointment, onClose }: AppointmentDetailProps) {
  const canAct = useCan(['appointments.book', 'showroom.manage']);
  const canOpenLead = useCan('leads.view');
  const [step, setStep] = useState<'card' | 'reschedule' | 'check_out'>('card');
  const { lead_id: leadId, state } = appointment;
  const { data: lead } = useGetLeadQuery(leadId ?? skipToken);
  const [updateLead, { isLoading: isBusy }] = useUpdateLeadMutation();
  const isUpcoming = state === 'not_confirmed' || state === 'confirmed';
  const isIn = state === 'in_showroom' || state === 'on_test_drive';

  if (lead && step === 'reschedule') return <AppointmentDialog lead={lead} onClose={onClose} />;
  if (lead && step === 'check_out') return <CheckOutDialog lead={lead} onClose={onClose} />;

  const setStatus = (appointmentStatus: AppointmentChange) => {
    if (!leadId) return;
    void updateLead({ id: leadId, body: { appointment_status: appointmentStatus } }).then(
      ({ data }) => {
        if (!data) return;
        notify.success(APPOINTMENTS_TEXT.DONE);
        onClose();
      },
    );
  };

  const stateConfig = APPOINTMENT_STATES[state];
  return (
    <Dialog title={appointment.customer} onClose={onClose}>
      <dl className="grid grid-cols-[7rem_1fr] gap-y-2 text-sm">
        <dt className="text-muted">{APPOINTMENTS_TEXT.TYPE}</dt>
        <dd className="font-medium">{APPOINTMENT_TYPES[appointment.type].label}</dd>
        <dt className="text-muted">{APPOINTMENTS_TEXT.WHEN}</dt>
        <dd>
          {formatLongDateTime(appointment.starts_at)} · {appointment.duration_minutes}{' '}
          {APPOINTMENTS_TEXT.MINUTES}
        </dd>
        <dt className="text-muted">{APPOINTMENTS_TEXT.VEHICLE}</dt>
        <dd>{appointment.vehicle}</dd>
        <dt className="text-muted">{APPOINTMENTS_TEXT.SALESPERSON}</dt>
        <dd>{appointment.owner?.name ?? APPOINTMENTS_TEXT.UNASSIGNED}</dd>
        <dt className="text-muted">{APPOINTMENTS_TEXT.STATUS}</dt>
        <dd>
          <Badge tone={stateConfig.tone}>{stateConfig.label}</Badge>
        </dd>
      </dl>
      <div className="border-line mt-5 flex flex-wrap gap-2 border-t pt-4">
        {canAct && leadId && isUpcoming && (
          <>
            {state === 'not_confirmed' && (
              <Button size="sm" disabled={isBusy} onClick={() => setStatus('confirmed')}>
                {APPOINTMENTS_TEXT.CONFIRM}
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              disabled={isBusy}
              onClick={() =>
                void updateLead({ id: leadId, body: { showroom: { action: 'check_in' } } }).then(
                  ({ data }) => {
                    if (!data) return;
                    notify.success(`${appointment.customer}: ${APPOINTMENTS_TEXT.CHECKED_IN}`);
                    onClose();
                  },
                )
              }
            >
              {APPOINTMENTS_TEXT.CHECK_IN}
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={!lead}
              onClick={() => setStep('reschedule')}
            >
              {APPOINTMENTS_TEXT.RESCHEDULE}
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={isBusy}
              onClick={() => setStatus('no_show')}
            >
              {APPOINTMENTS_TEXT.NO_SHOW}
            </Button>
            <Button
              size="sm"
              variant="danger"
              disabled={isBusy}
              onClick={() => setStatus('cancelled')}
            >
              {APPOINTMENTS_TEXT.CANCEL}
            </Button>
          </>
        )}
        {canAct && leadId && isIn && (
          <Button size="sm" disabled={!lead} onClick={() => setStep('check_out')}>
            {APPOINTMENTS_TEXT.CHECK_OUT}
          </Button>
        )}
        {appointment.deal_id && (
          <ButtonLink size="sm" variant="outline" href={ROUTES.DEALS}>
            {APPOINTMENTS_TEXT.OPEN_DEALS}
          </ButtonLink>
        )}
        {leadId && canOpenLead && (
          <ButtonLink size="sm" variant="ghost" href={leadPath(leadId)} className="ml-auto">
            {APPOINTMENTS_TEXT.OPEN_LEAD}
          </ButtonLink>
        )}
      </div>
    </Dialog>
  );
}
