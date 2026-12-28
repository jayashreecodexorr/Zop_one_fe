import { Ban, Building2, CircleCheck, MailPlus } from 'lucide-react';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { StatCard } from '@/shared/components/ui/stat-card';
import { useGetTenantStatsQuery } from '../platform.api';
import { PLATFORM_TEXT } from '../platform.constants';

export function TenantStats() {
  const { data } = useGetTenantStatsQuery();
  const value = (count: number | undefined) => count ?? <Skeleton className="my-1 h-4 w-8" />;
  return (
    <div className="grid shrink-0 grid-cols-2 gap-2.5 lg:grid-cols-4">
      <StatCard
        label={PLATFORM_TEXT.STAT_TOTAL}
        value={value(data?.total)}
        icon={Building2}
        tone="primary"
      />
      <StatCard
        label={PLATFORM_TEXT.STAT_ACTIVE}
        value={value(data?.active)}
        icon={CircleCheck}
        tone="success"
      />
      <StatCard
        label={PLATFORM_TEXT.STAT_INVITED}
        value={value(data?.invited)}
        icon={MailPlus}
        tone="info"
      />
      <StatCard
        label={PLATFORM_TEXT.STAT_SUSPENDED}
        value={value(data?.suspended)}
        icon={Ban}
        tone="danger"
      />
    </div>
  );
}
