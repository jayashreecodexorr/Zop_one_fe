import { CircleCheck } from 'lucide-react';
import { cn } from '@/shared/utils/cn';
import { formatTime } from '@/shared/utils/format-date';
import { CALENDAR_KINDS } from '../calendar.constants';
import type { EventChipProps } from '../calendar.types';

/** An appointment, test drive or task: a box on the day grid, or one line in a month cell. */
export function EventChip({ event, onOpen, isBlock = false }: EventChipProps) {
  const time = formatTime(event.starts_at);

  return (
    <button
      type="button"
      onClick={() => onOpen(event)}
      title={`${time} ${event.title}`}
      className={cn(
        'w-full overflow-hidden rounded-md px-1.5 text-left text-xs leading-tight',
        CALENDAR_KINDS[event.kind].color,
        isBlock ? 'h-full py-1 shadow-sm ring-1 ring-white' : 'h-5',
        event.isDone && 'opacity-60',
      )}
    >
      <span className={cn('flex items-center gap-1', !isBlock && 'h-full')}>
        {event.kind === 'task' && <CircleCheck size={11} className="mt-px shrink-0" />}
        <span className={cn('truncate font-medium', event.isDone && 'line-through')}>
          {isBlock ? event.title : `${time} ${event.title}`}
        </span>
      </span>
      {isBlock && <span className="block truncate opacity-90">{time}</span>}
    </button>
  );
}
