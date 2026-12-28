import { BadgeCheck, CalendarCheck, Landmark, RefreshCw, Truck } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { StatCard } from '@/shared/components/ui/stat-card';
import { formatAgo } from '@/shared/utils/format-date';
import { notify } from '@/shared/utils/notify';
import { useSyncDealsMutation } from '../deals.api';
import { DEALS_TEXT } from '../deals.constants';
import type { DealKpiStripProps } from '../deals.types';

export function DealKpiStrip({ list }: DealKpiStripProps) {
  const [sync, { isLoading }] = useSyncDealsMutation();
  const value = (count: number | undefined) => count ?? <Skeleton className="my-1 h-4 w-8" />;

  return (
    <div className="grid shrink-0 grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-5">
      <StatCard
        label={DEALS_TEXT.SOLD_MTD}
        value={value(list?.kpis.sold_mtd)}
        icon={BadgeCheck}
        tone="success"
      />
      <StatCard
        label={DEALS_TEXT.PENDING}
        value={value(list?.kpis.pending_delivery)}
        icon={Truck}
        tone="warning"
      />
      <StatCard
        label={DEALS_TEXT.IN_FINANCE}
        value={value(list?.kpis.in_finance)}
        icon={Landmark}
        tone="info"
      />
      <StatCard
        label={DEALS_TEXT.THIS_WEEK}
        value={value(list?.kpis.deliveries_this_week)}
        icon={CalendarCheck}
        tone="primary"
      />
      <div className="border-line rounded-card shadow-card flex items-center justify-between gap-2 border bg-white px-3.5 py-2 text-xs">
        <span>
          <span className="text-muted block">{DEALS_TEXT.LAST_SYNC}</span>
          <span className="font-semibold">{list ? formatAgo(list.last_sync_at) : '…'}</span>
        </span>
        <Button
          size="sm"
          variant="outline"
          disabled={isLoading}
          onClick={() =>
            void sync().then(({ error }) => {
              if (!error) notify.success(DEALS_TEXT.SYNCED);
            })
          }
        >
          <RefreshCw size={14} className={isLoading ? 'animate-spin' : undefined} />
          {DEALS_TEXT.REFRESH}
        </Button>
      </div>
    </div>
  );
}
