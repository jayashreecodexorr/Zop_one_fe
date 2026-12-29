import { CalendarClock, CalendarDays, Plus } from 'lucide-react';
import { useState } from 'react';
import { ActionMenu } from '@/shared/components/ui/action-menu';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { cn } from '@/shared/utils/cn';
import { formatLongDateTime } from '@/shared/utils/format-date';
import { notify } from '@/shared/utils/notify';
import { useUpdateLeadMutation } from '../../leads.api';
import { AppointmentDialog } from './appointment-dialog';
import { DETAIL_TEXT } from './lead-detail.constants';
import type { NextActionCardProps, NextActionMode } from './lead-detail.types';
import {
  APPOINTMENT_TEXT,
  isMissedTime,
  isOpenLead,
  NEXT_ACTION_ACTIONS,
  NEXT_ACTION_TEXT,
} from './lead-flow.constants';
import { NextActionDialog } from './next-action-dialog';

/**
 * Ticking the action marks it done and asks for the next one, so a lead is never left without. The
 * call to confirm an appointment whose time passed turns into a reschedule step.
 */
export function NextActionCard({ lead, variant = 'full' }: NextActionCardProps) {
  const { appointment } = lead;
  const isPassedCall =
    !!lead.next_action?.for_appointment &&
    !!appointment &&
    !lead.is_in_showroom &&
    isMissedTime(appointment.starts_at);
  const nextAction = isPassedCall ? null : lead.next_action;
  const isSimple = variant === 'simple';
  const isOpen = isOpenLead(lead.status_code);
  const [mode, setMode] = useState<NextActionMode>();
  const [isRebooking, setIsRebooking] = useState(false);
  const [updateLead] = useUpdateLeadMutation();

  const remove = () =>
    void updateLead({ id: lead.id, body: { next_action: null } }).then(
      ({ data }) => data && notify.success(NEXT_ACTION_TEXT.DELETED),
    );

  return (
    <Card padding="sm" className="flex items-center gap-2.5">
      <CalendarDays size={16} className="mt-0.5 shrink-0 self-start" />
      <div className="min-w-0 flex-1">
        <h2 className="text-subheading font-bold">{DETAIL_TEXT.NEXT_ACTION}</h2>
        {isPassedCall ? (
          <p>
            {APPOINTMENT_TEXT.RESCHEDULE}
            <span className="text-danger block text-xs">
              {APPOINTMENT_TEXT.MISSED}: {formatLongDateTime(appointment.starts_at)}
            </span>
          </p>
        ) : nextAction ? (
          <label
            className={cn('flex gap-2', isSimple ? 'flex-row-reverse items-center' : 'items-start')}
          >
            <input
              type="checkbox"
              checked={false}
              disabled={!isOpen}
              onChange={() => setMode('done')}
              className={cn(
                'shrink-0',
                isSimple
                  ? 'checked:bg-primary size-5 appearance-none rounded-full border-2 border-slate-300'
                  : 'accent-primary mt-0.5 size-3.5',
              )}
            />
            <span className={cn(isSimple && 'flex-1')}>
              {nextAction.title}
              <span
                className={cn(
                  'block text-xs',
                  nextAction.is_overdue ? 'text-danger' : 'text-muted',
                )}
              >
                {formatLongDateTime(nextAction.due_at)}
              </span>
            </span>
          </label>
        ) : (
          <p className="text-muted">{DETAIL_TEXT.NO_NEXT_ACTION}</p>
        )}
      </div>
      {isOpen && isPassedCall && (
        <Button variant="outline" size="sm" onClick={() => setIsRebooking(true)}>
          <CalendarClock size={14} />
          {NEXT_ACTION_TEXT.RESCHEDULE}
        </Button>
      )}
      {isOpen && !nextAction && !isPassedCall && (
        <Button variant="outline" size="sm" onClick={() => setMode('new')}>
          <Plus size={14} />
          {NEXT_ACTION_TEXT.SET}
        </Button>
      )}
      {isOpen && nextAction && !isSimple && (
        <ActionMenu
          label={DETAIL_TEXT.NEXT_ACTION_MENU}
          actions={NEXT_ACTION_ACTIONS}
          onSelect={(action) => (action === 'Edit' ? setMode('edit') : remove())}
        />
      )}
      {isRebooking && <AppointmentDialog lead={lead} onClose={() => setIsRebooking(false)} />}
      {mode && <NextActionDialog lead={lead} mode={mode} onClose={() => setMode(undefined)} />}
    </Card>
  );
}
