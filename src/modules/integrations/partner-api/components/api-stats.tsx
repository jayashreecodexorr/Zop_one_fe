import { Activity, CircleCheck, CircleX, Clock } from 'lucide-react';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { StatCard } from '@/shared/components/ui/stat-card';
import { useGetPartnerStatsQuery } from '../partner-api.api';
import { PARTNER_TEXT } from '../partner-api.constants';
import { agoOf } from '../partner-api.utils';

const NUMBER = new Intl.NumberFormat('en-CA');

export function ApiStats() {
  const { data } = useGetPartnerStatsQuery();
  if (!data) return <Skeleton className="h-14" />;

  return (
    <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
      <StatCard
        label={PARTNER_TEXT.REQUESTS_TODAY}
        value={NUMBER.format(data.requests_today)}
        icon={Activity}
        tone="primary"
      />
      <StatCard
        label={PARTNER_TEXT.SUCCESS_RATE}
        value={<span className="text-success">{data.success_rate}%</span>}
        icon={CircleCheck}
        tone="success"
      />
      <StatCard
        label={PARTNER_TEXT.FAILED}
        value={<span className="text-danger">{NUMBER.format(data.failed_count)}</span>}
        icon={CircleX}
        tone="danger"
      />
      <StatCard
        label={PARTNER_TEXT.LAST_REQUEST}
        value={data.last_request_at ? agoOf(data.last_request_at) : PARTNER_TEXT.NO_REQUEST}
        icon={Clock}
        tone="info"
      />
    </div>
  );
}
