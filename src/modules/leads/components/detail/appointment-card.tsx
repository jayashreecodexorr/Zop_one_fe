import { CalendarClock, LogIn, LogOut, Plus } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { ActionMenu } from '@/shared/components/ui/action-menu';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { formatLongDateTime, formatTime } from '@/shared/utils/format-date';
import { notify } from '@/shared/utils/notify';
import { useUpdateLeadMutation } from '../../leads.api';
import type { UpdateLeadDto } from '../../leads.types';
import { AppointmentDialog } from './appointment-dialog';
import type {
  AppointmentAction,
  AppointmentDialogKind,
  LeadSectionProps,
} from './lead-detail.types';
import {
  APPOINTMENT_ACTIONS,
  APPOINTMENT_DONE,
  APPOINTMENT_TEXT,
  isMissedTime,
  isOpenLead,
  LAST_APPOINTMENT,
  VISIT_TEXT,
} from './lead-flow.constants';

const CheckOutDialog = dynamic(() =>
  import('./check-out-dialog').then((file) => file.CheckOutDialog),
);

const STATUS_OF: Readonly<Record<Exclude<AppointmentAction, 'Reschedule'>, UpdateLeadDto>> = {
  Confirm: { appointment_status: 'confirmed' },
  'No show': { appointment_status: 'no_show' },
  Cancel: { appointment_status: 'cancelled' },
};

/**
 * Everything about the visit of the customer: book, confirm, move, cancel, no show, and check in or
 * out of the showroom. A walk-in can check in without a booked appointment. Once the time passed
 * without a check in, the badge says so; the menu has No show and Reschedule.
 */
export function AppointmentCard({ lead }: LeadSectionProps) {
  const {
    appointment,
    next_appointment: next,
    last_appointment: last,
    is_in_showroom: isInShowroom,
  } = lead;
  const isOpen = isOpenLead(lead.status_code);
  const [dialog, setDialog] = useState<AppointmentDialogKind>();
  const [updateLead, { isLoading: isSaving }] = useUpdateLeadMutation();
  const close = () => setDialog(undefined);
  const isMissed = isOpen && !isInShowroom && !!appointment && isMissedTime(appointment.starts_at);
  const actions = APPOINTMENT_ACTIONS.filter(
    (action) => action !== 'Confirm' || !appointment?.is_confirmed,
  );

  const handleAction = (action: AppointmentAction) => {
    if (action === 'Reschedule') {
      setDialog('book');
      return;
    }
    void updateLead({ id: lead.id, body: STATUS_OF[action] }).then(
      ({ data }) => data && notify.success(APPOINTMENT_DONE[action]),
    );
  };

  const handleCheckIn = () => {
    void updateLead({ id: lead.id, body: { showroom: { action: 'check_in' } } }).then(
      ({ data }) => data && notify.success(VISIT_TEXT.CHECKED_IN),
    );
  };

  return (
    <Card padding="sm" className="flex flex-wrap items-center gap-2.5">
      <CalendarClock size={16} className="mt-0.5 shrink-0 self-start" />
      <div className="min-w-0 flex-1">
        <h2 className="flex items-center gap-2 text-subheading font-bold">
          {APPOINTMENT_TEXT.TITLE}
          {isInShowroom && (
            <Badge tone="info">
              {lead.checked_in_at
                ? `${VISIT_TEXT.CHECKED_IN_AT} ${formatTime(lead.checked_in_at)}`
                : VISIT_TEXT.IN_SHOWROOM}
            </Badge>
          )}
        </h2>
        {appointment ? (
          <p className="flex flex-wrap items-center gap-x-2">
            {appointment.purpose}
            {isMissed ? (
              <Badge tone="danger">{APPOINTMENT_TEXT.MISSED}</Badge>
            ) : (
              <Badge tone={appointment.is_confirmed ? 'success' : 'warning'}>
                {appointment.is_confirmed
                  ? APPOINTMENT_TEXT.CONFIRMED
                  : APPOINTMENT_TEXT.NOT_CONFIRMED}
              </Badge>
            )}
            <span className="text-muted block w-full text-xs">
              {formatLongDateTime(appointment.starts_at)}
              {next?.ends_at && ` – ${formatTime(next.ends_at)}`}
              {next?.host && ` ${APPOINTMENT_TEXT.WITH} ${next.host.name}`}
            </span>
          </p>
        ) : (
          <p className="text-muted">
            {last
              ? `${APPOINTMENT_TEXT.LAST}: ${formatLongDateTime(last.starts_at)}, ${LAST_APPOINTMENT[last.status]}`
              : APPOINTMENT_TEXT.NONE}
          </p>
        )}
      </div>
      {isOpen && appointment && (
        <ActionMenu label={APPOINTMENT_TEXT.MENU} actions={actions} onSelect={handleAction} />
      )}
      {isOpen && (
        <div className="flex w-full gap-2 pl-6.5">
          {isInShowroom ? (
            <Button variant="outline" size="sm" onClick={() => setDialog('checkOut')}>
              <LogOut size={14} />
              {VISIT_TEXT.CHECK_OUT}
            </Button>
          ) : (
            <Button variant="outline" size="sm" disabled={isSaving} onClick={handleCheckIn}>
              <LogIn size={14} />
              {VISIT_TEXT.CHECK_IN}
            </Button>
          )}
          {!appointment && (
            <Button variant="outline" size="sm" onClick={() => setDialog('book')}>
              <Plus size={14} />
              {APPOINTMENT_TEXT.BOOK}
            </Button>
          )}
        </div>
      )}
      {dialog === 'book' && <AppointmentDialog lead={lead} onClose={close} />}
      {dialog === 'checkOut' && <CheckOutDialog lead={lead} onClose={close} />}
    </Card>
  );
}
