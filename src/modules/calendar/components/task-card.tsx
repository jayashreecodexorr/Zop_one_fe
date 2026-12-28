import { useState } from 'react';
import { TaskDoneDialog } from '@/modules/tasks';
import { Button, ButtonLink } from '@/shared/components/ui/button';
import { Dialog } from '@/shared/components/ui/dialog';
import { leadPath } from '@/shared/constants/routes.constants';
import { formatLongDateTime } from '@/shared/utils/format-date';
import { CALENDAR_TEXT } from '../calendar.constants';
import type { TaskCardProps } from '../calendar.types';

/** A task opened from the calendar: who, when, open the lead or mark it done. */
export function TaskCard({ task, onClose }: TaskCardProps) {
  const [isFinishing, setIsFinishing] = useState(false);
  if (isFinishing) return <TaskDoneDialog task={task} onClose={onClose} />;

  const rows = [
    [CALENDAR_TEXT.CUSTOMER, task.customer],
    [CALENDAR_TEXT.DUE, formatLongDateTime(task.due_at)],
    [CALENDAR_TEXT.OWNER, task.owner.name],
  ] as const;

  return (
    <Dialog title={task.title} onClose={onClose}>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-muted">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 flex justify-end gap-2">
        {task.lead_id && (
          <ButtonLink href={leadPath(task.lead_id)} variant="outline">
            {CALENDAR_TEXT.OPEN_LEAD}
          </ButtonLink>
        )}
        {task.done_at ? (
          <span className="text-success self-center text-sm font-medium">{CALENDAR_TEXT.DONE}</span>
        ) : (
          <Button onClick={() => setIsFinishing(true)}>{CALENDAR_TEXT.MARK_DONE}</Button>
        )}
      </div>
    </Dialog>
  );
}
