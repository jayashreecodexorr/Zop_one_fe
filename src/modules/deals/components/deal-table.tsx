import { Handshake } from 'lucide-react';
import Link from 'next/link';
import { EmptyState } from '@/shared/components/ui/empty-state';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { Table } from '@/shared/components/ui/table';
import { leadPath } from '@/shared/constants/routes.constants';
import { formatDay } from '@/shared/utils/format-date';
import { CANCELLED_HEADERS, DEALS_TEXT, DELIVERED_HEADERS } from '../deals.constants';
import type { DealTableProps } from '../deals.types';

const CELL = 'px-1.5 py-2';

export function DealTable({ list, status }: DealTableProps) {
  if (!list) return <Skeleton className="h-64" />;
  if (list.items.length === 0) return <EmptyState icon={Handshake} title={DEALS_TEXT.EMPTY} />;
  const isDelivered = status === 'delivered';

  return (
    <Table
      headers={isDelivered ? DELIVERED_HEADERS : CANCELLED_HEADERS}
      sort={undefined}
      onSort={() => undefined}
    >
      {list.items.map((deal) => (
        <tr key={deal.id} className="hover:bg-slate-50">
          <td className={`${CELL} pl-3 font-medium`}>
            {deal.lead_id ? (
              <Link href={leadPath(deal.lead_id)} className="hover:underline">
                {deal.customer}
              </Link>
            ) : (
              deal.customer
            )}
          </td>
          <td className={CELL}>
            {deal.vehicle} <span className="text-muted">#{deal.stock_number}</span>
          </td>
          <td className={CELL}>{deal.dms_number}</td>
          <td className={CELL}>{deal.owner.name}</td>
          <td className={CELL}>{formatDay(deal.sold_at)}</td>
          <td className={CELL}>
            {isDelivered
              ? deal.delivered_at && formatDay(deal.delivered_at)
              : (deal.cancel_reason ?? '')}
          </td>
        </tr>
      ))}
    </Table>
  );
}
