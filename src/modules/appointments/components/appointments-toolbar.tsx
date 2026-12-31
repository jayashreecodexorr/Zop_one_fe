import { CalendarPlus, ChevronLeft, ChevronRight, UserPlus } from 'lucide-react';
import { useCan } from '@/modules/auth';
import { TableMenu } from '@/modules/views';
import { Button } from '@/shared/components/ui/button';
import { IconButton } from '@/shared/components/ui/icon-button';
import { FilterSelect } from '@/shared/components/ui/select';
import { addDays, todayKey, weekStartOf } from '@/shared/utils/format-date';
import { APPOINTMENTS_TEXT, DAYS_IN_WEEK, TYPE_OPTIONS } from '../appointments.constants';
import type { AppointmentsToolbarProps } from '../appointments.types';
import { weekLabel } from '../appointments.utils';

/** The week shown, the filters, Add walk-in and Book Appointment. */
export function AppointmentsToolbar({
  week,
  onWeekChange,
  filters,
  onFiltersChange,
  salespeople,
  onBook,
  onWalkIn,
}: AppointmentsToolbarProps) {
  const canBook = useCan('appointments.book');
  const canAddWalkIn = useCan(['showroom.manage', 'leads.create']);

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-2">
      <div className="flex items-center gap-1">
        <IconButton
          icon={ChevronLeft}
          label={APPOINTMENTS_TEXT.PREVIOUS}
          onClick={() => onWeekChange(addDays(week, -DAYS_IN_WEEK))}
        />
        <span className="min-w-40 text-center text-sm font-semibold">{weekLabel(week)}</span>
        <IconButton
          icon={ChevronRight}
          label={APPOINTMENTS_TEXT.NEXT}
          onClick={() => onWeekChange(addDays(week, DAYS_IN_WEEK))}
        />
        <Button size="sm" variant="outline" onClick={() => onWeekChange(weekStartOf(todayKey()))}>
          {APPOINTMENTS_TEXT.THIS_WEEK}
        </Button>
      </div>
      <FilterSelect
        label={APPOINTMENTS_TEXT.SALESPERSON}
        options={salespeople.map(({ id, name }) => ({ value: id, label: name }))}
        value={filters.owner}
        onChange={(owner) => onFiltersChange({ ...filters, owner })}
      />
      <FilterSelect
        label={APPOINTMENTS_TEXT.TYPE}
        options={TYPE_OPTIONS}
        value={filters.type}
        onChange={(type) => onFiltersChange({ ...filters, type })}
      />
      <div className="ml-auto flex items-center gap-2">
        {canAddWalkIn && (
          <Button variant="outline" onClick={onWalkIn}>
            <UserPlus size={16} />
            {APPOINTMENTS_TEXT.ADD_WALK_IN}
          </Button>
        )}
        {canBook && (
          <Button onClick={onBook}>
            <CalendarPlus size={16} />
            {APPOINTMENTS_TEXT.BOOK}
          </Button>
        )}
        <TableMenu list="appointments" />
      </div>
    </div>
  );
}
