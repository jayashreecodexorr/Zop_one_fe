import { Car, Pencil, Phone, Trash2, UserRound, X } from 'lucide-react';
import { useCan } from '@/modules/auth';
import { ActionMenu } from '@/shared/components/ui/action-menu';
import { Badge } from '@/shared/components/ui/badge';
import { Button, ButtonLink } from '@/shared/components/ui/button';
import { IconButton } from '@/shared/components/ui/icon-button';
import { leadPath } from '@/shared/constants/routes.constants';
import { cn } from '@/shared/utils/cn';
import { longDay, timeRange } from '../calendar-format.utils';
import { CALENDAR_TEXT, EVENT_STATUSES, EVENT_TYPES, POPOVER_TEXT } from '../calendar.constants';
import type { EventPopoverProps } from '../calendar-props.types';
import type { StatusAction } from '../calendar.types';
import { useChangeEvent } from '../hooks/use-change-event';
import { AnchoredPanel } from './anchored-panel';

/** The other states of a booking, under "More". */
const STATUS_ACTIONS: readonly StatusAction[] = [
  { label: POPOVER_TEXT.CONFIRM, status: 'confirmed' },
  { label: POPOVER_TEXT.UNCONFIRM, status: 'not_confirmed' },
  { label: POPOVER_TEXT.NO_SHOW, status: 'no_show' },
];

/** An event up close: who, when and which vehicle, and what can be done with it. */
export function EventPopover({ event, anchor, onClose, onDialog }: EventPopoverProps) {
  const canOpenLead = useCan('leads.view');
  const { change, isBusy, canChange } = useChangeEvent(event);
  const { status, leadId, isDone = false } = event;
  const isTask = event.type === 'task';
  const isWaiting = status === 'confirmed' || status === 'not_confirmed';
  const actions = STATUS_ACTIONS.filter((action) => action.status !== status);
  const people = [
    event.ownerName && `${POPOVER_TEXT.SALES}: ${event.ownerName}`,
    event.bdcName && `${POPOVER_TEXT.BDC}: ${event.bdcName}`,
  ].filter(Boolean);

  return (
    <AnchoredPanel label={event.title} anchor={anchor} onClose={onClose}>
      <div className="flex justify-end">
        {canChange && (
          <>
            <IconButton
              icon={Pencil}
              iconSize={16}
              label={POPOVER_TEXT.EDIT}
              onClick={() => onDialog({ kind: 'edit', event })}
            />
            <IconButton
              icon={Trash2}
              iconSize={16}
              label={POPOVER_TEXT.DELETE}
              onClick={() => onDialog({ kind: 'delete', event })}
            />
            <ActionMenu
              label={POPOVER_TEXT.MORE}
              actions={
                isTask
                  ? [isDone ? CALENDAR_TEXT.MARK_NOT_DONE : CALENDAR_TEXT.MARK_DONE]
                  : actions.map(({ label }) => label)
              }
              onSelect={(label) => {
                const action = actions.find((item) => item.label === label);
                change(isTask || !action ? { isDone: !isDone } : { status: action.status });
              }}
            />
          </>
        )}
        <IconButton icon={X} label={POPOVER_TEXT.CLOSE} onClick={onClose} />
      </div>
      <div className="grid grid-cols-[1rem_1fr] items-start gap-x-3 gap-y-2.5 px-1 pb-1 text-compact">
        <span className={cn('mt-1.5 size-3.5 rounded-sm', EVENT_TYPES[event.type].square)} />
        <div>
          <h3 className={cn('text-lg font-semibold', isDone && 'line-through')}>{event.title}</h3>
          <p className="text-muted">
            {longDay(event.day)} · {event.allDay ? CALENDAR_TEXT.ALL_DAY : timeRange(event)}
          </p>
        </div>
        {event.vehicle && (
          <>
            <Car size={16} className="mt-px" />
            <p>
              {event.vehicle}
              {event.stockNumber && (
                <span className="text-muted">
                  {` · ${POPOVER_TEXT.STOCK} ${event.stockNumber}`}
                </span>
              )}
            </p>
          </>
        )}
        {people.length > 0 && (
          <>
            <UserRound size={16} className="mt-px" />
            <p>{people.join(' · ')}</p>
          </>
        )}
        {event.phone && (
          <>
            <Phone size={16} className="mt-px" />
            <a href={`tel:${event.phone}`} className="w-fit hover:underline">
              {event.phone}
            </a>
          </>
        )}
        {(status ?? isDone) && (
          <div className="col-start-2">
            {status ? (
              <Badge tone={EVENT_STATUSES[status].tone}>{EVENT_STATUSES[status].label}</Badge>
            ) : (
              <Badge tone="success">{CALENDAR_TEXT.DONE}</Badge>
            )}
          </div>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-2 px-1 pb-1 empty:hidden">
        {leadId && canOpenLead && (
          <ButtonLink size="sm" href={leadPath(leadId)}>
            {POPOVER_TEXT.OPEN_LEAD}
          </ButtonLink>
        )}
        {canChange && isTask && !isDone && (
          <Button
            size="sm"
            variant="outline"
            disabled={isBusy}
            onClick={() => change({ isDone: true })}
          >
            {CALENDAR_TEXT.MARK_DONE}
          </Button>
        )}
        {canChange && isWaiting && (
          <Button
            size="sm"
            variant="outline"
            disabled={isBusy}
            onClick={() => change({ status: 'checked_in' })}
          >
            {POPOVER_TEXT.CHECK_IN}
          </Button>
        )}
        {canChange && !isTask && status !== 'checked_in' && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => onDialog({ kind: 'reschedule', event })}
          >
            {POPOVER_TEXT.RESCHEDULE}
          </Button>
        )}
      </div>
    </AnchoredPanel>
  );
}
