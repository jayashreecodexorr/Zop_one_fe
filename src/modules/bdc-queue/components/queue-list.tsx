import { Badge } from '@/shared/components/ui/badge';
import { Card } from '@/shared/components/ui/card';
import { RowsSkeleton } from '@/shared/components/ui/skeletons';
import { Tabs } from '@/shared/components/ui/tabs';
import { cn } from '@/shared/utils/cn';
import { formatAgo, formatTime } from '@/shared/utils/format-date';
import { QUEUE_FILTERS, QUEUE_REASONS, QUEUE_TEXT } from '../bdc-queue.constants';
import type { QueueItem, QueueListProps } from '../bdc-queue.types';

/** "1 h", "Retry 11:30, try 2 of 3" or "Stale · 5 d". */
const detailOf = (item: QueueItem): string => {
  if (item.reason === 'retry' && item.retry_at) {
    return `${formatTime(item.retry_at)} · ${QUEUE_TEXT.TRY} ${item.attempt} ${QUEUE_TEXT.OF} ${item.max_attempts}`;
  }
  return formatAgo(item.since).replace(' ago', '');
};

export function QueueList({
  list,
  counts,
  filter,
  onFilterChange,
  activeId,
  onPick,
}: QueueListProps) {
  return (
    <Card padding="none" className="flex min-h-0 flex-col lg:w-80 lg:shrink-0">
      <header className="border-line flex flex-col gap-2 border-b px-3 py-2.5">
        <h2 className="text-subheading font-bold">
          {QUEUE_TEXT.MY_QUEUE} <span className="text-muted">{counts?.all ?? '…'}</span>
        </h2>
        <Tabs
          label={QUEUE_TEXT.FILTERS}
          variant="chips"
          items={QUEUE_FILTERS.map((item) => ({ ...item, count: counts?.[item.value] }))}
          value={filter}
          onChange={onFilterChange}
        />
      </header>
      {!list && <RowsSkeleton rows={8} />}
      <ul className="divide-line min-h-0 divide-y overflow-y-auto">
        {list?.items.map((item) => {
          const reason = QUEUE_REASONS[item.reason];
          return (
            <li key={item.lead_id}>
              <button
                type="button"
                aria-current={item.lead_id === activeId}
                onClick={() => onPick(item.lead_id)}
                className={cn(
                  'flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs hover:bg-slate-50',
                  item.lead_id === activeId && 'bg-tint/60',
                )}
              >
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{item.customer}</span>
                  <span className="text-muted">{detailOf(item)}</span>
                </span>
                <Badge tone={reason.tone}>{reason.label}</Badge>
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
