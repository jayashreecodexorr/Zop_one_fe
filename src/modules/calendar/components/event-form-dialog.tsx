import { useState } from 'react';
import { useCan } from '@/modules/auth';
import { useGetOpportunitiesQuery } from '@/modules/opportunities';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { useForm } from '@/shared/hooks/use-form';
import { notify } from '@/shared/utils/notify';
import { useCreateCalendarEventMutation, useUpdateCalendarEventMutation } from '../calendar.api';
import {
  CALENDAR_EVENT_TYPES,
  CALENDAR_TEXT,
  DURATION_OPTIONS,
  EVENT_TYPES,
  FORM_TEXT,
  POPOVER_TEXT,
} from '../calendar.constants';
import type { EventFormDialogProps } from '../calendar-props.types';
import type { EventFormValues } from '../calendar.types';
import { firstValues, minutesOfTime, timesOf } from '../event-form.utils';

const required = (value: string) => (value.trim() ? undefined : FORM_TEXT.REQUIRED);

/** Adds an event, changes one, or moves one to another time. */
export function EventFormDialog({ dialog, settings, day, now, onClose }: EventFormDialogProps) {
  const { kind } = dialog;
  const event = dialog.kind === 'create' ? undefined : dialog.event;
  const [type, setType] = useState(dialog.kind === 'create' ? dialog.type : dialog.event.type);
  const [hasNoTime, setHasNoTime] = useState(event?.allDay ?? false);
  const canViewAll = useCan('leads.viewAll');
  const canSeeTasks = useCan('tasks.view');
  const { data: board } = useGetOpportunitiesQuery(
    { view: canViewAll ? 'all' : 'mine' },
    { skip: kind !== 'create' },
  );
  const [create, creating] = useCreateCalendarEventMutation();
  const [update, updating] = useUpdateCalendarEventMutation();
  const isTask = type === 'task';
  const isAllDay = isTask && hasNoTime;
  const isMoveOnly = kind === 'reschedule';
  const [initial] = useState(() => firstValues(event, day, now));

  const { values, change, field, submit } = useForm<EventFormValues>(initial, {
    leadId: (value) => (kind === 'create' ? required(value) : undefined),
    title: (value) => (isTask && !isMoveOnly ? required(value) : undefined),
    day: required,
    time: (value, { day: date }) => {
      if (isAllDay) return undefined;
      const isMoved = !event || date !== initial.day || value !== initial.time;
      const isPast = date < now.day || (date === now.day && minutesOfTime(value) < now.minutes);
      // A task may be late; nobody books a visit in the past
      return required(value) ?? (!isTask && isMoved && isPast ? FORM_TEXT.PAST : undefined);
    },
  });
  const leadError = field('leadId').error;
  const customers = (board?.items ?? []).map(({ lead_id: value, name, vehicle }) => ({
    value,
    label: `${name} · ${vehicle}`,
  }));

  const save = async () => {
    const body = {
      ...timesOf(values, isAllDay, settings.timeZone),
      title: values.title.trim(),
      vehicle: values.vehicle.trim(),
      ownerId: values.ownerId || null,
    };
    const { data } = event
      ? await update({ id: event.id, body })
      : await create({ ...body, type, leadId: values.leadId });
    if (!data) return;
    notify.success(event ? POPOVER_TEXT.UPDATED : FORM_TEXT.CREATED);
    onClose();
  };

  const action = { create: FORM_TEXT.NEW, edit: FORM_TEXT.EDIT, reschedule: FORM_TEXT.RESCHEDULE };
  const isBusy = creating.isLoading || updating.isLoading;
  return (
    <FormDialog
      title={`${action[kind]} ${EVENT_TYPES[type].label.toLowerCase()}`}
      submitLabel={
        { create: CALENDAR_TEXT.CREATE, edit: FORM_TEXT.SAVE, reschedule: FORM_TEXT.RESCHEDULE }[
          kind
        ]
      }
      error={creating.error ?? updating.error}
      isDisabled={isBusy}
      onSubmit={submit(save)}
      onClose={onClose}
    >
      {event && <p className="text-compact font-medium">{event.customerName}</p>}
      {kind === 'create' && (
        <>
          <SelectField
            label={FORM_TEXT.TYPE}
            options={CALENDAR_EVENT_TYPES.filter((item) => item !== 'task' || canSeeTasks).map(
              (value) => ({ value, label: EVENT_TYPES[value].label }),
            )}
            value={type}
            onChange={(next) => {
              if (next) setType(next);
            }}
          />
          <div className="flex flex-col gap-1.5">
            <SelectField
              label={FORM_TEXT.CUSTOMER}
              placeholder={FORM_TEXT.CHOOSE_CUSTOMER}
              isRequired
              options={customers}
              value={values.leadId}
              onChange={(leadId) =>
                change({
                  leadId,
                  vehicle: board?.items.find((card) => card.lead_id === leadId)?.vehicle ?? '',
                })
              }
            />
            {leadError && <p className="text-danger text-xs">{leadError}</p>}
          </div>
        </>
      )}
      {isTask && !isMoveOnly && (
        <TextField label={FORM_TEXT.TITLE} isRequired {...field('title')} />
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField label={FORM_TEXT.DATE} type="date" isRequired {...field('day')} />
        {!isAllDay && (
          <>
            <TextField label={FORM_TEXT.START} type="time" isRequired {...field('time')} />
            <SelectField
              label={FORM_TEXT.DURATION}
              options={DURATION_OPTIONS}
              value={values.duration}
              onChange={(duration) => change({ duration })}
            />
          </>
        )}
      </div>
      {isTask && (
        <label className="flex w-fit cursor-pointer items-center gap-2 text-compact">
          <input
            type="checkbox"
            checked={hasNoTime}
            onChange={({ target }) => setHasNoTime(target.checked)}
            className="size-4"
          />
          {FORM_TEXT.NO_TIME}
        </label>
      )}
      {!isMoveOnly && !isTask && <TextField label={FORM_TEXT.VEHICLE} {...field('vehicle')} />}
      {!isMoveOnly && canViewAll && (
        <SelectField
          label={CALENDAR_TEXT.SALESPERSON}
          placeholder={FORM_TEXT.LEAD_OWNER}
          options={settings.salespeople.map(({ id, name }) => ({ value: id, label: name }))}
          value={values.ownerId}
          onChange={(ownerId) => change({ ownerId })}
        />
      )}
    </FormDialog>
  );
}
