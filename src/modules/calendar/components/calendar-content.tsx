import { Card } from '@/shared/components/ui/card';
import { ErrorState } from '@/shared/components/ui/empty-state';
import type { CalendarContentProps } from '../calendar-props.types';
import { EmptyNotice } from './empty-notice';
import { MonthGrid } from './month-grid';
import { ScheduleList } from './schedule-list';
import { WeekGrid } from './week-grid';

/** The days in the chosen view, with a note when they are empty or could not be loaded. */
export function CalendarContent({
  view,
  day,
  days,
  nowMinutes,
  isLoading,
  emptyText,
  error,
  onRetry,
  onDayPick,
  onCreate,
  onOpen,
  onMore,
}: CalendarContentProps) {
  return (
    <Card
      padding="none"
      className="relative flex h-[75vh] min-w-0 flex-col overflow-hidden lg:h-auto lg:flex-1"
    >
      {(view === 'day' || view === 'week') && (
        <WeekGrid
          key={view}
          days={days}
          nowMinutes={nowMinutes}
          isLoading={isLoading}
          onOpen={onOpen}
          onMore={onMore}
        />
      )}
      {view === 'month' && (
        <MonthGrid
          days={days}
          day={day}
          isLoading={isLoading}
          onDayPick={onDayPick}
          onOpen={onOpen}
          onMore={onMore}
        />
      )}
      {view === 'schedule' && <ScheduleList days={days} isLoading={isLoading} onOpen={onOpen} />}
      {error !== undefined && (
        <div className="absolute inset-0 z-30 bg-white">
          <ErrorState message={error} onRetry={onRetry} />
        </div>
      )}
      {emptyText !== undefined && <EmptyNotice text={emptyText} onCreate={onCreate} />}
    </Card>
  );
}
