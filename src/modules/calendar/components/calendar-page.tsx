'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { useGetAppointmentsQuery, type Appointment } from '@/modules/appointments';
import { useCan, useGetMeQuery } from '@/modules/auth';
import { useGetTasksQuery, type Task } from '@/modules/tasks';
import { Card } from '@/shared/components/ui/card';
import { Page } from '@/shared/components/ui/page';
import { todayKey } from '@/shared/utils/format-date';
import { KIND_ORDER } from '../calendar.constants';
import type { CalendarEvent, CalendarKind, CalendarMode, CreateChoice } from '../calendar.types';
import { daysOf, eventsOf, rangeOf } from '../calendar.utils';
import { CalendarHeader } from './calendar-header';
import { CalendarSide } from './calendar-side';
import { MonthGrid } from './month-grid';
import { TimeGrid } from './time-grid';

const AppointmentDetailDialog = dynamic(() =>
  import('@/modules/appointments').then((file) => file.AppointmentDetailDialog),
);
const LeadPickerDialog = dynamic(() =>
  import('@/modules/opportunities').then((file) => file.LeadPickerDialog),
);
const AddTaskDialog = dynamic(() => import('@/modules/tasks').then((file) => file.AddTaskDialog));
const TaskCard = dynamic(() => import('./task-card').then((file) => file.TaskCard));

const NO_APPOINTMENTS: Appointment[] = [];

/**
 * Appointments, test drives and tasks on one calendar, laid out like Google Calendar. Managers
 * (leads.viewAll) see everyone and can pick one salesperson; the others see only their own.
 */
export function CalendarPage() {
  const { data: me } = useGetMeQuery();
  const canViewAll = useCan('leads.viewAll');
  const canSeeTasks = useCan('tasks.view');
  const [mode, setMode] = useState<CalendarMode>('week');
  const [day, setDay] = useState(todayKey);
  const [shown, setShown] = useState<CalendarKind[]>([...KIND_ORDER]);
  const [picked, setPicked] = useState<string>();
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState<CalendarEvent>();
  const [creating, setCreating] = useState<CreateChoice>();
  const owner = canViewAll ? picked : me?.id;
  const range = rangeOf(mode, day);
  const { data: appointments } = useGetAppointmentsQuery({ ...range, owner });
  const { data: tasks } = useGetTasksQuery(
    { view: canViewAll ? 'team' : 'mine', owner },
    { skip: !canSeeTasks },
  );
  const allTasks: Task[] = tasks ? Object.values(tasks.groups).flat() : [];
  const query = search.trim().toLowerCase();
  const events = eventsOf(appointments?.items ?? NO_APPOINTMENTS, allTasks).filter(
    (event) =>
      shown.includes(event.kind) &&
      event.starts_at.slice(0, 10) >= range.from &&
      event.starts_at.slice(0, 10) <= range.to &&
      (!query ||
        event.title.toLowerCase().includes(query) ||
        (event.kind === 'task' && event.task.customer.toLowerCase().includes(query))),
  );
  const close = () => setOpen(undefined);
  const openDay = (next: string) => {
    setDay(next);
    setMode('day');
  };

  return (
    <Page isFitted>
      <CalendarHeader
        mode={mode}
        onModeChange={setMode}
        day={day}
        onDayChange={setDay}
        search={search}
        onSearchChange={setSearch}
      />
      <div className="flex min-h-0 flex-1 flex-col gap-2 lg:flex-row">
        <CalendarSide
          day={day}
          onDayChange={setDay}
          shown={shown}
          onShownChange={setShown}
          people={canViewAll ? (appointments?.salespeople ?? []) : []}
          owner={picked}
          onOwnerChange={setPicked}
          onCreate={setCreating}
        />
        <Card
          padding="none"
          className="flex min-h-[70vh] min-w-0 flex-1 flex-col overflow-hidden lg:min-h-0"
        >
          {mode === 'month' ? (
            <MonthGrid day={day} events={events} onOpen={setOpen} onPickDay={openDay} />
          ) : (
            <TimeGrid
              days={daysOf(mode, day)}
              events={events}
              onOpen={setOpen}
              onPickDay={openDay}
            />
          )}
        </Card>
      </div>
      {open?.kind === 'task' && <TaskCard task={open.task} onClose={close} />}
      {open && open.kind !== 'task' && (
        <AppointmentDetailDialog appointment={open.appointment} onClose={close} />
      )}
      {creating === 'appointment' && (
        <LeadPickerDialog kind="book" onClose={() => setCreating(undefined)} />
      )}
      {creating === 'task' && <AddTaskDialog onClose={() => setCreating(undefined)} />}
    </Page>
  );
}
