import Link from 'next/link';
import { memo } from 'react';
import { useCan } from '@/modules/auth';
import { Avatar } from '@/shared/components/ui/avatar';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { leadPath } from '@/shared/constants/routes.constants';
import { formatCurrency } from '@/shared/utils/format-currency';
import { formatDateTime } from '@/shared/utils/format-date';
import { notify } from '@/shared/utils/notify';
import { useCollectDepositMutation, useMarkDeliveredMutation } from '../deals.api';
import { DEALS_TEXT, PAYMENTS } from '../deals.constants';
import type { DealCardProps } from '../deals.types';

export const DealCard = memo(function DealCard({ deal }: DealCardProps) {
  const canChange = useCan('leads.markSold');
  const [collect, { isLoading: isCollecting }] = useCollectDepositMutation();
  const [deliver, { isLoading: isDelivering }] = useMarkDeliveredMutation();
  const payment = PAYMENTS[deal.payment];

  return (
    <article className="border-line flex flex-col gap-1.5 rounded-lg border bg-white p-2.5 text-xs shadow-xs">
      <div className="flex items-start justify-between gap-2">
        {deal.lead_id ? (
          <Link
            href={leadPath(deal.lead_id)}
            className="text-compact font-semibold hover:underline"
          >
            {deal.customer}
          </Link>
        ) : (
          <span className="text-compact font-semibold">{deal.customer}</span>
        )}
        <Badge tone={payment.tone}>{payment.label}</Badge>
      </div>
      <p className="text-slate-700">
        {deal.vehicle} · <span className="text-muted">#{deal.stock_number}</span>
      </p>
      <p className="text-muted">
        {DEALS_TEXT.ZOP} #{deal.dms_number}
      </p>
      <p>
        {deal.is_deposit_paid ? (
          <span className="text-success font-medium">
            {DEALS_TEXT.PAID} {formatCurrency(deal.deposit_amount)}
          </span>
        ) : (
          <span className="text-warning font-medium">
            {DEALS_TEXT.DEPOSIT_PENDING} {formatCurrency(deal.deposit_amount)}
          </span>
        )}
        {deal.finance_status && <span> · {deal.finance_status}</span>}
        {deal.prep_note && <span> · {deal.prep_note}</span>}
      </p>
      {deal.delivery_at && (
        <p className="font-medium">
          {DEALS_TEXT.DELIVERY} {formatDateTime(deal.delivery_at)}
        </p>
      )}
      {canChange && deal.stage === 'deposit' && !deal.is_deposit_paid && (
        <Button
          size="sm"
          variant="outline"
          disabled={isCollecting}
          onClick={() =>
            void collect(deal.id).then(({ data }) => {
              if (data) notify.success(`${deal.customer}: ${DEALS_TEXT.COLLECTED}`);
            })
          }
        >
          {DEALS_TEXT.COLLECT}
        </Button>
      )}
      {canChange && deal.stage === 'ready' && (
        <Button
          size="sm"
          disabled={isDelivering}
          onClick={() =>
            void deliver(deal.id).then(({ data }) => {
              if (data) notify.success(`${deal.customer}: ${DEALS_TEXT.DELIVERED_DONE}`);
            })
          }
        >
          {DEALS_TEXT.MARK_DELIVERED}
        </Button>
      )}
      <div className="border-line text-muted flex items-center gap-1.5 border-t pt-1.5">
        <Avatar name={deal.owner.name} size="xs" />
        <span className="text-slate-700">{deal.owner.name.split(' ')[0]}</span>
      </div>
    </article>
  );
});
