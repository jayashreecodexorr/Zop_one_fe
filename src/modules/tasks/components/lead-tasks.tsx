'use client';

import { Plus } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { useCan } from '@/modules/auth';
import { Button } from '@/shared/components/ui/button';
import { useGetTasksQuery } from '../tasks.api';
import { LEAD_TASK_GROUPS, TASKS_TEXT } from '../tasks.constants';
import type { LeadTasksProps, Task } from '../tasks.types';
import { TaskGroupSection } from './task-group-section';

const TaskDoneDialog = dynamic(() =>
  import('./task-done-dialog').then((file) => file.TaskDoneDialog),
);
const AddTaskDialog = dynamic(() => import('./add-task-dialog').then((file) => file.AddTaskDialog));

/** The Tasks tab of a lead: every task of its customer, whoever owns it. */
export function LeadTasks({ leadId }: LeadTasksProps) {
  const { data } = useGetTasksQuery({ view: 'team', lead_id: leadId });
  const canChange = useCan('leads.update');
  const [done, setDone] = useState<Task>();
  const [isAdding, setIsAdding] = useState(false);

  return (
    <div className="flex h-full flex-col gap-2 overflow-y-auto p-2">
      {canChange && (
        <Button size="sm" variant="outline" className="self-end" onClick={() => setIsAdding(true)}>
          <Plus size={14} />
          {TASKS_TEXT.ADD}
        </Button>
      )}
      {LEAD_TASK_GROUPS.map((group) => (
        <TaskGroupSection
          key={group}
          group={group}
          tasks={data?.groups[group]}
          showOwner
          onDone={setDone}
        />
      ))}
      {done && <TaskDoneDialog task={done} onClose={() => setDone(undefined)} />}
      {isAdding && <AddTaskDialog leadId={leadId} onClose={() => setIsAdding(false)} />}
    </div>
  );
}
