'use client';

import { Headset, Plus } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useAppRouter } from '@/shared/hooks/use-app-router';
import { useState } from 'react';
import { useCan } from '@/modules/auth';
import { useGetLeadStatsQuery, useLeadOptions } from '@/modules/leads';
import { Button, ButtonLink } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { ErrorState } from '@/shared/components/ui/empty-state';
import { Page } from '@/shared/components/ui/page';
import { FilterSelect } from '@/shared/components/ui/select';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { Tabs } from '@/shared/components/ui/tabs';
import { ROUTES } from '@/shared/constants/routes.constants';
import { useGetTasksQuery } from '../tasks.api';
import { DUE_OPTIONS, GROUP_ORDER, TASK_TABS, TASKS_TEXT } from '../tasks.constants';
import type { Task, TaskFilters, TasksPageProps } from '../tasks.types';
import { TaskGroupSection } from './task-group-section';

const TaskDoneDialog = dynamic(() =>
  import('./task-done-dialog').then((file) => file.TaskDoneDialog),
);
const AddTaskDialog = dynamic(() => import('./add-task-dialog').then((file) => file.AddTaskDialog));

const LOADING_NUMBER = <Skeleton className="my-1 h-6 w-10" />;

export function TasksPage({ view: chosen }: TasksPageProps) {
  const router = useAppRouter();
  const canViewTeam = useCan('leads.viewAll');
  const canWorkQueue = useCan('bdcQueue.work');
  const view = chosen === 'team' && canViewTeam ? 'team' : 'mine';
  const [filters, setFilters] = useState<TaskFilters>({});
  const [done, setDone] = useState<Task>();
  const [isAdding, setIsAdding] = useState(false);
  const { data, currentData, error, refetch } = useGetTasksQuery({ view, ...filters });
  const { optionsOf } = useLeadOptions();
  const { data: stats } = useGetLeadStatsQuery(undefined, { skip: view !== 'team' });

  return (
    <Page>
      <div className="flex flex-wrap items-center gap-2">
        <Tabs
          label={TASKS_TEXT.TABS}
          items={TASK_TABS.filter(({ value }) => value === 'mine' || canViewTeam).map(
            ({ value, label }) => ({ value, label, count: data?.tabs[value] ?? undefined }),
          )}
          value={view}
          onChange={(value) => {
            const next = TASK_TABS.find((item) => item.value === value);
            if (next) router.push(next.href);
          }}
        />
        <div className="ml-auto flex gap-2">
          {canWorkQueue && (
            <ButtonLink href={ROUTES.BDC_QUEUE} variant="outline">
              <Headset size={16} />
              {TASKS_TEXT.WORK_QUEUE}
            </ButtonLink>
          )}
          <Button onClick={() => setIsAdding(true)}>
            <Plus size={16} />
            {TASKS_TEXT.ADD}
          </Button>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <FilterSelect
          label={TASKS_TEXT.TYPE}
          options={optionsOf('task_type')}
          value={filters.type}
          onChange={(type) => setFilters({ ...filters, type })}
        />
        {view === 'team' && (
          <FilterSelect
            label={TASKS_TEXT.ASSIGNED_TO}
            options={(stats?.owners ?? []).map(({ id, name }) => ({ value: id, label: name }))}
            value={filters.owner}
            onChange={(owner) => setFilters({ ...filters, owner })}
          />
        )}
        <FilterSelect
          label={TASKS_TEXT.DUE}
          options={DUE_OPTIONS}
          value={filters.due}
          onChange={(due) => setFilters({ ...filters, due })}
        />
      </div>
      <div className="grid items-start gap-2 lg:grid-cols-[1fr_15rem]">
        <div className="flex flex-col gap-2">
          {error && !currentData && (
            <ErrorState message={error.message} onRetry={() => void refetch()} />
          )}
          {(currentData ?? !error) &&
            GROUP_ORDER.map((group) => (
              <TaskGroupSection
                key={group}
                group={group}
                tasks={currentData?.groups[group]}
                showOwner={view === 'team'}
                onDone={setDone}
              />
            ))}
        </div>
        <div className="flex flex-col gap-2">
          <Card padding="sm">
            <p className="text-muted text-xs">{TASKS_TEXT.COMPLETED}</p>
            <p className="text-2xl font-bold">{data ? data.completed_this_week : LOADING_NUMBER}</p>
          </Card>
          <Card padding="sm">
            <p className="text-muted text-xs">{TASKS_TEXT.ON_TIME}</p>
            <p className="text-2xl font-bold">
              {data
                ? data.on_time_rate === null
                  ? TASKS_TEXT.NO_RATE
                  : `${data.on_time_rate}%`
                : LOADING_NUMBER}
            </p>
          </Card>
        </div>
      </div>
      {done && <TaskDoneDialog task={done} onClose={() => setDone(undefined)} />}
      {isAdding && <AddTaskDialog onClose={() => setIsAdding(false)} />}
    </Page>
  );
}
