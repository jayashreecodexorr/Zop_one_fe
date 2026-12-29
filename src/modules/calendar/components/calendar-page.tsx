'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { useCan, useGetMeQuery } from '@/modules/auth';
import { ErrorState } from '@/shared/components/ui/empty-state';
import { Page } from '@/shared/components/ui/page';
import { toZoned } from '@/shared/utils/time-zone';
import { useGetCalendarEventsQuery, useGetCalendarSettingsQuery } from '../calendar.api';
import { CALENDAR_EVENT_TYPES, CALENDAR_TEXT, EMPTY_TEXT } from '../calendar.constants';
import type { CalendarBodyProps, OpenHandlers } from '../calendar-props.types';
import type { CalendarDialog, CalendarEventType, CalendarView, OpenPanel } from '../calendar.types';
import { buildDays, daysOf, itemsOf, rangeOf } from '../calendar.utils';
import { useNow } from '../hooks/use-now';
import { CalendarContent } from './calendar-content';
import { CalendarSidebar } from './calendar-sidebar';
import { CalendarSkeleton } from './calendar-skeleton';
import { CalendarToolbar } from './calendar-toolbar';
import { EventPopover } from './event-popover';
import { MorePopover } from './more-popover';

const EventFormDialog = dynamic(() =>
  import('./event-form-dialog').then((file) => file.EventFormDialog),
);
const DeleteEventDialog = dynamic(() =>
  import('./delete-event-dialog').then((file) => file.DeleteEventDialog),
);

/**
 * Showroom visits, appointments, test drives and tasks, laid out like Google Calendar. Managers
 * (leads.viewAll) see everyone; a sales rep sees only their own.
 */
export function CalendarPage() {
  const { data: settings, error, refetch } = useGetCalendarSettingsQuery();

  return (
    <Page isFitted>
      {settings && <CalendarBody settings={settings} />}
      {!settings &&
        (error ? (
          <ErrorState message={error.message} onRetry={() => void refetch()} />
        ) : (
          <CalendarSkeleton />
        ))}
    </Page>
  );
}

function CalendarBody({ settings }: CalendarBodyProps) {
  const time = useNow();
  const now = toZoned(new Date(time).toISOString(), settings.timeZone);
  const { data: me } = useGetMeQuery();
  const canBook = useCan('appointments.book') && me?.is_read_only === false;
  const canSeeTasks = useCan('tasks.view');
  const [view, setView] = useState<CalendarView>('week');
  // Undefined is today, so the calendar moves on by itself at midnight
  const [picked, setPicked] = useState<string>();
  const [hidden, setHidden] = useState<CalendarEventType[]>([]);
  const [panel, setPanel] = useState<OpenPanel>();
  const [dialog, setDialog] = useState<CalendarDialog>();

  const day = picked ?? now.day;
  const shownDays = daysOf(view, day);
  const query = useGetCalendarEventsQuery(rangeOf(shownDays, settings.timeZone));
  const items = itemsOf(query.currentData ?? [], settings.timeZone, time);
  const shown = items.filter((item) => !hidden.includes(item.type));
  const days = buildDays(shownDays, shown, settings, now.day);
  const types = CALENDAR_EVENT_TYPES.filter((type) => type !== 'task' || canSeeTasks);

  const nothing = items.length === 0 ? EMPTY_TEXT[view] : CALENDAR_TEXT.NO_MATCHES;
  const emptyText = query.currentData && shown.length === 0 ? nothing : undefined;

  const closePanel = () => setPanel(undefined);
  const closeDialog = () => setDialog(undefined);
  const openDialog = (next: CalendarDialog) => {
    closePanel();
    setDialog(next);
  };
  const handlers: OpenHandlers = {
    onOpen: ({ id }, anchor) =>
      setPanel({ kind: 'event', id, anchor: anchor.getBoundingClientRect() }),
    onMore: (moreDay, events, anchor) =>
      setPanel({
        kind: 'day',
        day: moreDay,
        ids: events.map(({ id }) => id),
        anchor: anchor.getBoundingClientRect(),
      }),
  };
  const openItem = panel?.kind === 'event' && items.find(({ id }) => id === panel.id);

  return (
    <>
      <CalendarToolbar view={view} onViewChange={setView} day={day} onDayChange={setPicked} />
      <div className="flex min-h-0 flex-1 flex-col gap-3 lg:flex-row">
        <CalendarSidebar
          view={view}
          day={day}
          today={now.day}
          onDayPick={(next) => {
            setPicked(next);
            if (view !== 'day') setView('week');
          }}
          types={types}
          hidden={hidden}
          onHiddenChange={setHidden}
          onCreate={canBook ? (type) => openDialog({ kind: 'create', type }) : undefined}
        />
        <CalendarContent
          view={view}
          day={day}
          days={days}
          nowMinutes={now.minutes}
          isLoading={!query.currentData && !query.error}
          emptyText={emptyText}
          error={query.error?.message}
          onRetry={() => void query.refetch()}
          onDayPick={(next) => {
            setPicked(next);
            setView('day');
          }}
          onCreate={
            canBook && items.length === 0
              ? () => openDialog({ kind: 'create', type: 'appointment' })
              : undefined
          }
          {...handlers}
        />
      </div>
      {panel && openItem && (
        <EventPopover
          key={openItem.id}
          event={openItem}
          anchor={panel.anchor}
          onClose={closePanel}
          onDialog={openDialog}
        />
      )}
      {panel?.kind === 'day' && (
        <MorePopover
          day={panel.day}
          events={items.filter(({ id }) => panel.ids.includes(id))}
          anchor={panel.anchor}
          onOpen={handlers.onOpen}
          onClose={closePanel}
        />
      )}
      {dialog?.kind === 'delete' && (
        <DeleteEventDialog event={dialog.event} onClose={closeDialog} />
      )}
      {dialog && dialog.kind !== 'delete' && (
        <EventFormDialog
          dialog={dialog}
          settings={settings}
          day={day}
          now={now}
          onClose={closeDialog}
        />
      )}
    </>
  );
}
