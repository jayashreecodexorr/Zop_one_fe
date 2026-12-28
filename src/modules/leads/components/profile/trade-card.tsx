import { ArrowLeftRight, Car, CircleCheck, CircleDashed } from 'lucide-react';
import { Badge } from '@/shared/components/ui/badge';
import { Card } from '@/shared/components/ui/card';
import { cn } from '@/shared/utils/cn';
import { formatCurrency } from '@/shared/utils/format-currency';
import { PROFILE_TEXT } from '../../lead-profile.constants';
import type { LeadCardProps } from '../../lead-profile.types';

export function TradeCard({ lead }: LeadCardProps) {
  const { trade_in: tradeIn } = lead;

  return (
    <Card
      padding="sm"
      title={PROFILE_TEXT.TRADE}
      icon={ArrowLeftRight}
      action={tradeIn?.is_agreed && <Badge tone="success">{PROFILE_TEXT.COMPLETED}</Badge>}
    >
      {tradeIn ? (
        <div className="flex flex-col gap-2 text-xs">
          <div className="flex gap-2">
            <Car size={16} className="text-muted mt-0.5 shrink-0" />
            <div className="min-w-0">
              <p className="font-semibold">{tradeIn.vehicle}</p>
              <p>
                {PROFILE_TEXT.TRADE_VALUE}: {formatCurrency(tradeIn.trade_value)}
              </p>
              <p className="text-muted">
                {PROFILE_TEXT.PAYOFF}: {formatCurrency(tradeIn.payoff_amount)} |{' '}
                {PROFILE_TEXT.EQUITY}: {formatCurrency(tradeIn.trade_value - tradeIn.payoff_amount)}
              </p>
            </div>
          </div>
          <p
            className={cn(
              'flex items-center gap-1.5 rounded-md px-2 py-1.5 font-medium',
              tradeIn.is_agreed ? 'bg-success-soft text-success' : 'bg-slate-100 text-slate-600',
            )}
          >
            {tradeIn.is_agreed ? <CircleCheck size={14} /> : <CircleDashed size={14} />}
            {tradeIn.is_agreed ? PROFILE_TEXT.TRADE_AGREED : PROFILE_TEXT.TRADE_PENDING}
          </p>
        </div>
      ) : (
        <p className="text-muted text-xs">{PROFILE_TEXT.NO_TRADE}</p>
      )}
    </Card>
  );
}
