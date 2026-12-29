'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { ErrorState } from '@/shared/components/ui/empty-state';
import { Page } from '@/shared/components/ui/page';
import { addDays, todayKey, weekStartOf } from '@/shared/utils/format-date';
import { useGetAppointmentsQuery } from '../appointments.api';
import { DAYS_IN_WEEK } from '../appointments.constants';
import type { Appointment, AppointmentFilters, AppointmentsPageProps } from '../appointments.types';
import { AppointmentsToolbar } from './appointments-toolbar';
import { ListView } from './list-view';

const AppointmentDetailDialog = dynamic(() =>
  import('./appointment-detail-dialog').then((file) => file.AppointmentDetailDialog),
);
const WalkInDialog = dynamic(() => import('./walk-in-dialog').then((file) => file.WalkInDialog));
const LeadPickerDialog = dynamic(() =>
  import('@/modules/opportunities').then((file) => file.LeadPickerDialog),
);

/** The appointments of a week as a list; the Calendar page shows them on a calendar. */
export function AppointmentsPage({ initialType }: AppointmentsPageProps) {
  const [week, setWeek] = useState(() => weekStartOf(todayKey()));
  const [filters, setFilters] = useState<AppointmentFilters>({ type: initialType });
  const [open, setOpen] = useState<Appointment>();
  const [isBooking, setIsBooking] = useState(false);
  const [isAddingWalkIn, setIsAddingWalkIn] = useState(false);
  const {
    data,
    currentData: list,
    error,
    refetch,
  } = useGetAppointmentsQuery({
    from: week,
    to: addDays(week, DAYS_IN_WEEK - 1),
    ...filters,
  });

  return (
    <Page isFitted>
      <AppointmentsToolbar
        week={week}
        onWeekChange={setWeek}
        filters={filters}
        onFiltersChange={setFilters}
        salespeople={data?.salespeople ?? []}
        onBook={() => setIsBooking(true)}
        onWalkIn={() => setIsAddingWalkIn(true)}
      />
      <div className="min-h-0 flex-1 overflow-y-auto">
        {error && !list ? (
          <ErrorState message={error.message} onRetry={() => void refetch()} />
        ) : (
          <ListView list={list} onOpen={setOpen} />
        )}
      </div>
      {open && <AppointmentDetailDialog appointment={open} onClose={() => setOpen(undefined)} />}
      {isBooking && <LeadPickerDialog kind="book" onClose={() => setIsBooking(false)} />}
      {isAddingWalkIn && (
        <WalkInDialog
          salespeople={data?.salespeople ?? []}
          onClose={() => setIsAddingWalkIn(false)}
        />
      )}
    </Page>
  );
}
