import { Headset } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { useCan } from '@/modules/auth';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { EmptyState } from '@/shared/components/ui/empty-state';
import { TableSkeleton } from '@/shared/components/ui/skeletons';
import { Table } from '@/shared/components/ui/table';
import { formatAgo } from '@/shared/utils/format-date';
import { MONITOR_HEADERS, QUEUE_REASONS, QUEUE_TEXT } from '../bdc-queue.constants';
import type { QueueItem, QueueMonitorProps } from '../bdc-queue.types';

const ReassignDialog = dynamic(() =>
  import('./reassign-dialog').then((file) => file.ReassignDialog),
);

const CELL = 'px-1.5 py-2';

/** The manager's view: the same queue, read-only, with how long each lead waits. */
export function QueueMonitor({ list }: QueueMonitorProps) {
  const canReassign = useCan('leads.assign');
  const [reassigning, setReassigning] = useState<QueueItem>();
  if (!list) return <TableSkeleton headers={MONITOR_HEADERS} />;
  if (list.items.length === 0) return <EmptyState icon={Headset} title={QUEUE_TEXT.EMPTY} />;

  return (
    <>
      <p className="text-muted text-xs">{QUEUE_TEXT.READ_ONLY}</p>
      <Table headers={MONITOR_HEADERS} sort={undefined} onSort={() => undefined}>
        {list.items.map((item) => {
          const reason = QUEUE_REASONS[item.reason];
          return (
            <tr key={item.lead_id} className="hover:bg-slate-50">
              <td className={`${CELL} pl-3 font-medium`}>{item.customer}</td>
              <td className={CELL}>
                <Badge tone={reason.tone}>{reason.label}</Badge>
              </td>
              <td className={CELL}>{formatAgo(item.since)}</td>
              <td className={CELL}>
                {item.attempt} / {item.max_attempts}
              </td>
              <td className={CELL}>{item.worker.name}</td>
              <td className={CELL}>
                {canReassign && (
                  <Button size="sm" variant="outline" onClick={() => setReassigning(item)}>
                    {QUEUE_TEXT.REASSIGN}
                  </Button>
                )}
              </td>
            </tr>
          );
        })}
      </Table>
      {reassigning && (
        <ReassignDialog item={reassigning} onClose={() => setReassigning(undefined)} />
      )}
    </>
  );
}
