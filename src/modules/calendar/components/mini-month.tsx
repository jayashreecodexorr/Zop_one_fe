import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { IconButton } from '@/shared/components/ui/icon-button';
import { cn } from '@/shared/utils/cn';
import { longDay, monthTitle } from '../calendar-format.utils';
import { CALENDAR_TEXT, WEEKDAY_LETTERS } from '../calendar.constants';
import type { MiniMonthProps } from '../calendar-props.types';
import { isSameMonth, monthDays, stepDay } from '../calendar.utils';

/** The small month of the left panel, with the shown week in grey; a click opens that week. */
export function MiniMonth({ day, today, selected, onPick }: MiniMonthProps) {
  const [month, setMonth] = useState(day);
  const [shownFor, setShownFor] = useState(day);
  // A day picked elsewhere (Today, the arrows) brings its month into view
  if (shownFor !== day) {
    setShownFor(day);
    setMonth(day);
  }

  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <span className="pl-2 text-compact font-medium">{monthTitle(month)}</span>
        <div className="flex">
          <IconButton
            icon={ChevronLeft}
            label={CALENDAR_TEXT.PREVIOUS_MONTH}
            iconSize={16}
            onClick={() => setMonth(stepDay('month', month, -1))}
          />
          <IconButton
            icon={ChevronRight}
            label={CALENDAR_TEXT.NEXT_MONTH}
            iconSize={16}
            onClick={() => setMonth(stepDay('month', month, 1))}
          />
        </div>
      </div>
      <div className="grid grid-cols-7 gap-y-0.5 text-center text-caption">
        {WEEKDAY_LETTERS.map((letter, index) => (
          <span key={index} className="text-muted py-1 font-medium">
            {letter}
          </span>
        ))}
        {monthDays(month).map((cell) => (
          <button
            key={cell}
            type="button"
            aria-label={longDay(cell)}
            aria-current={cell === today ? 'date' : undefined}
            onClick={() => onPick(cell)}
            className={cn(
              'group flex justify-center',
              selected.includes(cell) && 'bg-tint',
              cell === selected[0] && 'rounded-l-full',
              cell === selected.at(-1) && 'rounded-r-full',
            )}
          >
            <span
              className={cn(
                'flex size-6.5 items-center justify-center rounded-full',
                cell === today ? 'bg-primary font-semibold text-white' : 'group-hover:bg-slate-200',
                !isSameMonth(cell, month) && cell !== today && 'text-slate-400',
              )}
            >
              {Number(cell.slice(8))}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
