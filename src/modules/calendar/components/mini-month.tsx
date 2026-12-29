import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { IconButton } from '@/shared/components/ui/icon-button';
import { cn } from '@/shared/utils/cn';
import { todayKey } from '@/shared/utils/format-date';
import { CALENDAR_TEXT, WEEKDAY_LETTERS } from '../calendar.constants';
import type { MiniMonthProps } from '../calendar.types';
import { isSameMonth, monthDays, stepDay, titleOf } from '../calendar.utils';

/** The small month of the left panel: a click opens that day. */
export function MiniMonth({ day, onPick }: MiniMonthProps) {
  const [month, setMonth] = useState(day);
  const [shownFor, setShownFor] = useState(day);
  const today = todayKey();
  // A day picked elsewhere (Today, the arrows) brings its month into view
  if (shownFor !== day) {
    setShownFor(day);
    setMonth(day);
  }

  return (
    <div className="px-1">
      <div className="mb-1 flex items-center justify-between">
        <span className="pl-1 text-sm font-medium">{titleOf('month', month)}</span>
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
      <div className="grid grid-cols-7 text-center text-caption">
        {WEEKDAY_LETTERS.map((letter, index) => (
          <span key={index} className="text-muted py-1 font-medium">
            {letter}
          </span>
        ))}
        {monthDays(month).map((cell) => (
          <button
            key={cell}
            type="button"
            onClick={() => onPick(cell)}
            className={cn(
              'mx-auto flex size-7 items-center justify-center rounded-full',
              cell === today
                ? 'bg-primary font-semibold text-white'
                : cell === day
                  ? 'bg-tint text-primary font-semibold'
                  : 'hover:bg-slate-100',
              !isSameMonth(cell, month) && cell !== today && 'text-muted',
            )}
          >
            {Number(cell.slice(8))}
          </button>
        ))}
      </div>
    </div>
  );
}
