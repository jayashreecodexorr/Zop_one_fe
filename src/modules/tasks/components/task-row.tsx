import Link from 'next/link';
import { memo } from 'react';
import { NEXT_ACTION_ICONS, useLeadOptions } from '@/modules/leads';
import { Avatar } from '@/shared/components/ui/avatar';
import { leadPath } from '@/shared/constants/routes.constants';
import { cn } from '@/shared/utils/cn';
import { formatDateTime } from '@/shared/utils/format-date';
import { TASKS_TEXT } from '../tasks.constants';
import type { TaskRowProps } from '../tasks.types';

export const TaskRow = memo(function TaskRow({ task, showOwner, onDone }: TaskRowProps) {
  const { labelOf } = useLeadOptions();
  const Icon = NEXT_ACTION_ICONS[task.type];
  const isDone = task.done_at !== null;

  return (
    <li className="flex items-center gap-3 px-3 py-2 text-xs hover:bg-slate-50">
      <input
        type="checkbox"
        aria-label={`${TASKS_TEXT.MARK_DONE}: ${task.title}`}
        checked={isDone}
        disabled={isDone}
        onChange={() => onDone(task)}
        className="accent-primary size-4 shrink-0"
      />
      <Icon size={16} className="text-primary shrink-0" />
      <span className={cn('min-w-0 flex-1', isDone && 'text-muted line-through')}>
        <span className="block truncate font-medium">{task.title}</span>
        <span className="text-muted">{labelOf('task_type', task.task_type)} · </span>
        {task.lead_id ? (
          <Link href={leadPath(task.lead_id)} className="text-muted hover:underline">
            {task.customer}
          </Link>
        ) : (
          <span className="text-muted">{task.customer}</span>
        )}
      </span>
      {showOwner && (
        <span className="flex items-center gap-1.5 max-sm:hidden">
          <Avatar name={task.owner.name} size="xs" />
          {task.owner.name.split(' ')[0]}
        </span>
      )}
      <span className="text-muted w-32 shrink-0 text-right">
        {formatDateTime(task.done_at ?? task.due_at)}
      </span>
    </li>
  );
});
