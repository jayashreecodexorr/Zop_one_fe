'use client';

import { Headset } from 'lucide-react';
import { useState } from 'react';
import { useCan } from '@/modules/auth';
import { EmptyState } from '@/shared/components/ui/empty-state';
import { Page } from '@/shared/components/ui/page';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { useGetQueueQuery } from '../bdc-queue.api';
import { QUEUE_TEXT } from '../bdc-queue.constants';
import type { QueueFilter } from '../bdc-queue.types';
import { FocusCard } from './focus-card';
import { QueueList } from './queue-list';
import { QueueMonitor } from './queue-monitor';

/** Who works the queue gets one lead at a time; a manager watches it read-only. */
export function BdcQueuePage() {
  const canWork = useCan('bdcQueue.work');
  const [filter, setFilter] = useState<QueueFilter>('all');
  const [chosenId, setChosenId] = useState<string>();
  const { data: list } = useGetQueueQuery(filter);

  if (!canWork) {
    return (
      <Page title={QUEUE_TEXT.TEAM_QUEUE}>
        <QueueMonitor list={list} />
      </Page>
    );
  }

  const items = list?.items ?? [];
  // A saved lead leaves the queue; the card then moves to the lead in its place
  const index = Math.max(
    items.findIndex(({ lead_id: leadId }) => leadId === chosenId),
    0,
  );
  const item = items[index];
  const go = (step: number) => {
    const next = items[(index + step + items.length) % items.length];
    setChosenId(next?.lead_id);
  };

  return (
    <Page isFitted>
      <div className="flex min-h-0 flex-1 flex-col gap-2 lg:flex-row">
        <QueueList
          list={list}
          filter={filter}
          onFilterChange={setFilter}
          activeId={item?.lead_id}
          onPick={setChosenId}
        />
        {!list && <Skeleton className="flex-1" />}
        {list && !item && <EmptyState icon={Headset} title={QUEUE_TEXT.EMPTY} />}
        {item && (
          <FocusCard
            key={item.lead_id}
            item={item}
            position={index + 1}
            total={items.length}
            onPrevious={() => go(-1)}
            onNext={() => go(1)}
          />
        )}
      </div>
    </Page>
  );
}
