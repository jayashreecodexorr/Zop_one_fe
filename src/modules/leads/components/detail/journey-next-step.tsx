import { ArrowRight, CalendarPlus, CircleCheck, DollarSign, LogIn, LogOut } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { notify } from '@/shared/utils/notify';
import { JOURNEY_STEPS } from '../../leads.constants';
import { useUpdateLeadMutation } from '../../leads.api';
import type { JourneyStage, UpdateLeadDto } from '../../leads.types';
import { AppointmentDialog } from './appointment-dialog';
import { JOURNEY_TEXT, NEXT_STEP_HINTS } from './journey.constants';
import type { JourneyDialog, LeadSectionProps } from './lead-detail.types';
import { APPOINTMENT_TEXT, isOpenLead, SOLD_TEXT, VISIT_TEXT } from './lead-flow.constants';
import { NextActionDialog } from './next-action-dialog';

const CheckOutDialog = dynamic(() =>
  import('./check-out-dialog').then((file) => file.CheckOutDialog),
);
const SoldDialog = dynamic(() => import('./sold-dialog').then((file) => file.SoldDialog));

const labelOf = (stage: JourneyStage) =>
  JOURNEY_STEPS.find(({ value }) => value === stage)?.label ?? stage;

/** What moves the lead on from where it is, with the one button that does it. */
export function JourneyNextStep({ lead }: LeadSectionProps) {
  const [dialog, setDialog] = useState<JourneyDialog>();
  const [updateLead, { isLoading }] = useUpdateLeadMutation();
  const stage = lead.journey_stage;
  const isOpen = isOpenLead(lead.status_code);
  const close = () => setDialog(undefined);

  const save = (body: UpdateLeadDto, message: string) =>
    void updateLead({ id: lead.id, body }).then(({ data }) => data && notify.success(message));
  const moveTo = (next: JourneyStage) => (
    <Button
      size="sm"
      disabled={isLoading}
      onClick={() => save({ journey_stage: next }, JOURNEY_TEXT.MOVED)}
    >
      <ArrowRight size={14} />
      {JOURNEY_TEXT.MOVE_TO} {labelOf(next)}
    </Button>
  );

  const button = () => {
    switch (stage) {
      case 'created':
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
      case 'contacted':
        return (
          <Button size="sm" onClick={() => setDialog('book')}>
            <CalendarPlus size={14} />
            {APPOINTMENT_TEXT.BOOK}
          </Button>
        );
      case 'appointment':
      case 'visit':
        if (lead.is_in_showroom) {
          return (
            <Button size="sm" onClick={() => setDialog('checkOut')}>
              <LogOut size={14} />
              {VISIT_TEXT.CHECK_OUT}
            </Button>
          );
        }
        return stage === 'visit' ? (
          moveTo('test_drive')
        ) : (
          <Button
            size="sm"
            disabled={isLoading}
            onClick={() => save({ showroom: { action: 'check_in' } }, VISIT_TEXT.CHECKED_IN)}
          >
            <LogIn size={14} />
            {VISIT_TEXT.CHECK_IN}
          </Button>
        );
      case 'test_drive':
        return moveTo('numbers');
      case 'numbers':
        return (
          <Button size="sm" onClick={() => setDialog('sold')}>
            <DollarSign size={14} />
            {SOLD_TEXT.TITLE}
          </Button>
        );
      case 'sold':
        return null;
    }
  };

  return (
    <Card padding="sm" className="flex flex-wrap items-center gap-2">
      <div className="min-w-0 flex-1">
        <h2 className="text-subheading font-bold">{JOURNEY_TEXT.NEXT_STEP}</h2>
        <p className="text-muted text-xs">
          {isOpen || stage === 'sold' ? NEXT_STEP_HINTS[stage] : JOURNEY_TEXT.CLOSED}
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
