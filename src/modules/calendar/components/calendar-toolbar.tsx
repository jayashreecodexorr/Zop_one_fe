import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { IconButton } from '@/shared/components/ui/icon-button';
import { cn } from '@/shared/utils/cn';
import { titleOf } from '../calendar-format.utils';
import { CALENDAR_TEXT, VIEW_OPTIONS } from '../calendar.constants';
import type { CalendarToolbarProps } from '../calendar-props.types';
import { stepDay } from '../calendar.utils';

/** Today, back and ahead, the days shown, and Day | Week | Month | Schedule. */
export function CalendarToolbar({ view, onViewChange, day, onDayChange }: CalendarToolbarProps) {
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-2">
      <Button
        variant="outline"
        className="rounded-full! px-5"
        onClick={() => onDayChange(undefined)}
      >
        {CALENDAR_TEXT.TODAY}
      </Button>
      <div className="flex">
        <IconButton
          icon={ChevronLeft}
          label={CALENDAR_TEXT.PREVIOUS}
          onClick={() => onDayChange(stepDay(view, day, -1))}
        />
        <IconButton
          icon={ChevronRight}
          label={CALENDAR_TEXT.NEXT}
          onClick={() => onDayChange(stepDay(view, day, 1))}
        />
      </div>
      <h2 className="text-xl font-medium">{titleOf(view, day)}</h2>
      <div className="ml-auto flex flex-wrap items-center gap-2">
        <div
          role="group"
          aria-label={CALENDAR_TEXT.VIEW}
          className="border-line flex rounded-full border bg-white p-0.5"
        >
          {VIEW_OPTIONS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={value === view}
              onClick={() => onViewChange(value)}
              className={cn(
                'rounded-full px-3 py-1 text-compact font-medium',
                value === view ? 'bg-primary text-white' : 'hover:bg-slate-100',
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
