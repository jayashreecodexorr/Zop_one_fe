import { Badge } from '@/shared/components/ui/badge';
import { Card } from '@/shared/components/ui/card';
import { RowsSkeleton } from '@/shared/components/ui/skeletons';
import { TASK_GROUPS, TASKS_TEXT } from '../tasks.constants';
import type { TaskGroupSectionProps } from '../tasks.types';
import { TaskRow } from './task-row';

export function TaskGroupSection({
  group,
  label = TASK_GROUPS[group].label,
  tasks,
  showOwner,
  onDone,
}: TaskGroupSectionProps) {
  const { tone } = TASK_GROUPS[group];
  return (
    <Card padding="none">
      <header className="border-line flex items-center gap-2 border-b px-3 py-2 text-sm font-semibold">
        {label}
        <Badge tone={tone}>{tasks?.length ?? '…'}</Badge>
      </header>
      {!tasks && <RowsSkeleton rows={2} />}
      {tasks?.length === 0 && <p className="text-muted px-3 py-4 text-xs">{TASKS_TEXT.NONE}</p>}
      <ul className="divide-line divide-y">
        {tasks?.map((task) => (
          <TaskRow key={task.id} task={task} showOwner={showOwner} onDone={onDone} />
        ))}
      </ul>
    </Card>
  );
}
