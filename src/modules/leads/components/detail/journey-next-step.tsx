import { CalendarPlus, Car, CircleCheck, DollarSign, LogIn, LogOut } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { notify } from '@/shared/utils/notify';
import { workOf } from '../../lead-journey.utils';
import { useUpdateLeadMutation } from '../../leads.api';
import { AppointmentDialog } from './appointment-dialog';
import { JOURNEY_TEXT, STEP_HINTS } from './journey.constants';
import { nextStepOf } from './journey.utils';
import type { JourneyDialog, LeadSectionProps } from './lead-detail.types';
import { APPOINTMENT_TEXT, isOpenLead, VISIT_TEXT, WON_LEAD } from './lead-flow.constants';
import { useOpenLeadTab } from './lead-tab-context';
import { NextActionDialog } from './next-action-dialog';
import { useTickStep } from './use-tick-step';

const CheckOutDialog = dynamic(() =>
  import('./check-out-dialog').then((file) => file.CheckOutDialog),
);
const SoldDialog = dynamic(() => import('./sold-dialog').then((file) => file.SoldDialog));

/** What moves the lead on from where it is, with the one button that does it. */
export function JourneyNextStep({ lead }: LeadSectionProps) {
  const [dialog, setDialog] = useState<JourneyDialog>();
  const [updateLead, { isLoading }] = useUpdateLeadMutation();
  const { tick, isSaving } = useTickStep(lead.id);
  const openTab = useOpenLeadTab();
  const step = nextStepOf(lead);
  const isOpen = isOpenLead(lead.status_code);
  const close = () => setDialog(undefined);

  const checkIn = () =>
    void updateLead({ id: lead.id, body: { showroom: { action: 'check_in' } } }).then(
      ({ data }) => data && notify.success(VISIT_TEXT.CHECKED_IN),
    );

  const button = () => {
    if (!step) return null;
    if (step.is_manual) {
      return (
        <Button size="sm" disabled={isSaving} onClick={() => tick(step)}>
          <CircleCheck size={14} />
          {JOURNEY_TEXT.MARK_DONE}: {step.label}
        </Button>
      );
    }
    switch (workOf(step)) {
      case 'contacted':
        return lead.next_action ? (
          <Button size="sm" onClick={() => setDialog('done')}>
            <CircleCheck size={14} />
            {JOURNEY_TEXT.MARK_DONE}: {lead.next_action.title}
          </Button>
        ) : (
          <Button size="sm" onClick={() => setDialog('new')}>
            {JOURNEY_TEXT.SET_NEXT}
          </Button>
        );
      case 'appointment':
        return (
          <Button size="sm" onClick={() => setDialog('book')}>
            <CalendarPlus size={14} />
            {APPOINTMENT_TEXT.BOOK}
          </Button>
        );
      case 'visit':
        return (
          <Button size="sm" disabled={isLoading} onClick={checkIn}>
            <LogIn size={14} />
            {VISIT_TEXT.CHECK_IN}
          </Button>
        );
      case 'sold':
        return (
          <Button size="sm" onClick={() => setDialog('sold')}>
            <DollarSign size={14} />
            {WON_LEAD.sold.title}
          </Button>
        );
      default:
        // The test drive and the numbers: at check out, or on the Vehicles tab
        if (lead.is_in_showroom) {
          return (
            <Button size="sm" onClick={() => setDialog('checkOut')}>
              <LogOut size={14} />
              {VISIT_TEXT.CHECK_OUT}
            </Button>
          );
        }
        return (
          openTab && (
            <Button size="sm" onClick={() => openTab('vehicles')}>
              <Car size={14} />
              {JOURNEY_TEXT.OPEN_VEHICLES}
            </Button>
          )
        );
    }
  };

  const hint = step
    ? (STEP_HINTS[workOf(step)] ?? JOURNEY_TEXT.MANUAL_HINT)
    : JOURNEY_TEXT.COMPLETE;

  return (
    <Card padding="sm" className="flex flex-wrap items-center gap-2">
      <div className="min-w-0 flex-1">
        <h2 className="text-subheading font-bold">
          {JOURNEY_TEXT.NEXT_STEP}
          {isOpen && step && `: ${step.label}`}
        </h2>
        <p className="text-muted text-xs">
          {isOpen || lead.status_code === 'sold' ? hint : JOURNEY_TEXT.CLOSED}
        </p>
      </div>
      {isOpen && button()}
      {(dialog === 'done' || dialog === 'new') && (
        <NextActionDialog lead={lead} mode={dialog} onClose={close} />
      )}
      {dialog === 'book' && <AppointmentDialog lead={lead} onClose={close} />}
      {dialog === 'checkOut' && <CheckOutDialog lead={lead} onClose={close} />}
      {dialog === 'sold' && <SoldDialog lead={lead} onClose={close} />}
    </Card>
  );
}
