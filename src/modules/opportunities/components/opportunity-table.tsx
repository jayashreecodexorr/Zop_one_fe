import { useAppRouter } from '@/shared/hooks/use-app-router';
import { Avatar } from '@/shared/components/ui/avatar';
import { EmptyState } from '@/shared/components/ui/empty-state';
import { TableSkeleton } from '@/shared/components/ui/skeletons';
import { Table } from '@/shared/components/ui/table';
import { leadPath } from '@/shared/constants/routes.constants';
import { cn } from '@/shared/utils/cn';
import { formatDateTime } from '@/shared/utils/format-date';
import { dotOf, LIST_HEADERS, OPPORTUNITY_TEXT } from '../opportunities.constants';
import type { OpportunityTableProps } from '../opportunities.types';
import { stageLabel } from '../opportunities.utils';
import { SearchX } from 'lucide-react';

const CELL = 'px-1.5 py-2';

/** The board as rows: the same cards, one per line. */
export function OpportunityTable({ board }: OpportunityTableProps) {
  const router = useAppRouter();
  if (!board) return <TableSkeleton headers={LIST_HEADERS} hasAvatar />;
  if (board.items.length === 0) {
    return <EmptyState icon={SearchX} title={OPPORTUNITY_TEXT.NO_RESULTS} />;
  }

  return (
    <Table headers={LIST_HEADERS} sort={undefined} onSort={() => undefined}>
      {board.items.map((card) => (
        <tr
          key={card.lead_id}
          onClick={() => router.push(leadPath(card.lead_id))}
          className="cursor-pointer hover:bg-slate-50"
        >
          <td className={cn(CELL, 'pl-3 font-medium')}>
            <span className="flex items-center gap-2">
              <Avatar name={card.name} size="sm" />
              {card.name}
            </span>
          </td>
          <td className={CELL}>
            {card.vehicle}
            {card.more_vehicles > 0 && <span className="text-muted"> +{card.more_vehicles}</span>}
          </td>
          <td className={CELL}>
            <span className="flex items-center gap-1.5">
              <span className={cn('size-2 rounded-full', dotOf(card.stage))} />
              {stageLabel(board, card.stage)}
            </span>
          </td>
          <td className={CELL}>
            {card.next_action ? (
              <span className={cn(card.next_action.is_overdue && 'text-danger')}>
                {card.next_action.title} · {formatDateTime(card.next_action.due_at)}
              </span>
            ) : (
              <span className="text-danger">{OPPORTUNITY_TEXT.NO_NEXT_ACTION}</span>
            )}
          </td>
          <td className={CELL}>
            {card.owner?.name ?? (
              <span className="text-warning">{OPPORTUNITY_TEXT.UNASSIGNED}</span>
            )}
          </td>
          <td className={CELL}>
            {card.days_in_stage} {OPPORTUNITY_TEXT.DAYS_SHORT}
          </td>
        </tr>
      ))}
    </Table>
  );
}
