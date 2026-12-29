import { CarFront, CircleCheck, CircleDashed } from 'lucide-react';
import { Badge } from '@/shared/components/ui/badge';
import { Card } from '@/shared/components/ui/card';
import { cn } from '@/shared/utils/cn';
import { formatCurrency } from '@/shared/utils/format-currency';
import { PROFILE_TEXT } from '../../lead-profile.constants';
import type { LeadCardProps } from '../../lead-profile.types';

export function TradeCard({ lead }: LeadCardProps) {
  const { trade_in: tradeIn } = lead;
  const amounts = tradeIn
    ? [
        { label: PROFILE_TEXT.TRADE_VALUE, value: tradeIn.trade_value },
        { label: PROFILE_TEXT.PAYOFF, value: tradeIn.payoff_amount },
        { label: PROFILE_TEXT.EQUITY, value: tradeIn.trade_value - tradeIn.payoff_amount },
      ]
    : [];

  return (
    <Card
      padding="sm"
      title={PROFILE_TEXT.TRADE}
      icon={CarFront}
      action={tradeIn?.is_agreed && <Badge tone="success">{PROFILE_TEXT.COMPLETED}</Badge>}
    >
      {tradeIn ? (
        <div className="flex flex-col gap-2 text-xs">
          <p className="text-compact truncate font-bold" title={tradeIn.vehicle}>
            {tradeIn.vehicle}
          </p>
          <dl className="grid grid-cols-[128px_minmax(0,1fr)] gap-y-1">
            {amounts.map(({ label, value }) => (
              <div key={label} className="contents">
                <dt className="text-muted">{label}</dt>
                <dd className="font-medium">{formatCurrency(value)}</dd>
              </div>
            ))}
          </dl>
          <p
            className={cn(
              'flex items-center gap-1.5 rounded-md px-2 py-1.5 font-medium',
              tradeIn.is_agreed ? 'bg-success-soft text-success' : 'bg-slate-100 text-slate-600',
            )}
          >
            {tradeIn.is_agreed ? (
              <CircleCheck size={16} className="fill-success text-success-soft" />
            ) : (
              <CircleDashed size={14} />
            )}
            {tradeIn.is_agreed ? PROFILE_TEXT.TRADE_AGREED : PROFILE_TEXT.TRADE_PENDING}
          </p>
        </div>
      ) : (
        <p className="text-muted text-xs">{PROFILE_TEXT.NO_TRADE}</p>
      )}
    </Card>
  );
}
