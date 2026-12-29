import { Square, SquareCheck } from 'lucide-react';
import { CALENDAR_TEXT } from '../calendar.constants';
import type { TaskTickProps } from '../calendar-props.types';
import { useChangeEvent } from '../hooks/use-change-event';

/** The small checkbox of a task: a click marks it done, or open again. */
export function TaskTick({ event }: TaskTickProps) {
  const { change, isBusy, canChange } = useChangeEvent(event);
  const isDone = event.isDone === true;
  const Icon = isDone ? SquareCheck : Square;
  const label = isDone ? CALENDAR_TEXT.MARK_NOT_DONE : CALENDAR_TEXT.MARK_DONE;

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={isDone}
      aria-label={`${label}: ${event.title}`}
      title={label}
      disabled={isBusy || !canChange}
      onClick={() => change({ isDone: !isDone })}
      className="mt-px flex shrink-0"
    >
      <Icon size={13} />
    </button>
  );
}
