'use client';

import { Clock, PhoneIncoming, PhoneMissed, Phone } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { ErrorState } from '@/shared/components/ui/empty-state';
import { Page } from '@/shared/components/ui/page';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { StatCard } from '@/shared/components/ui/stat-card';
import { Tabs } from '@/shared/components/ui/tabs';
import { useGetCallsQuery } from '../calls.api';
import { CALL_FILTERS, CALLS_TEXT } from '../calls.constants';
import type { CallFilter, CallLog } from '../calls.types';
import { formatClock } from '../calls.utils';
import { ActiveCallPanel } from './active-call-panel';
import { CallTable } from './call-table';

const DialerDialog = dynamic(() => import('./dialer-dialog').then((file) => file.DialerDialog));

export function CallsPage() {
  const [filter, setFilter] = useState<CallFilter>('all');
  const [callBack, setCallBack] = useState<CallLog>();
  const { data, currentData, error, refetch } = useGetCallsQuery(filter);
  const value = (count: number | undefined) => count ?? <Skeleton className="my-1 h-4 w-8" />;

  return (
    <Page isFitted>
      <div className="grid shrink-0 grid-cols-2 gap-2 lg:grid-cols-4">
        <StatCard
          label={CALLS_TEXT.TODAY}
          value={value(data?.kpis.calls_today)}
          icon={Phone}
          tone="primary"
        />
        <StatCard
          label={CALLS_TEXT.INBOUND}
          value={value(data?.kpis.inbound)}
          icon={PhoneIncoming}
          tone="info"
        />
        <StatCard
          label={CALLS_TEXT.MISSED}
          value={value(data?.kpis.missed)}
          icon={PhoneMissed}
          tone="danger"
        />
        <StatCard
          label={CALLS_TEXT.AVG_TALK}
          value={data ? formatClock(data.kpis.avg_talk_seconds) : value(undefined)}
          icon={Clock}
          tone="success"
        />
      </div>
      <Tabs label={CALLS_TEXT.FILTERS} items={CALL_FILTERS} value={filter} onChange={setFilter} />
      <div className="flex min-h-0 flex-1 flex-col gap-2 lg:flex-row">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          {error && !currentData ? (
            <ErrorState message={error.message} onRetry={() => void refetch()} />
          ) : (
            <CallTable items={currentData?.items} onCallBack={setCallBack} />
          )}
        </div>
        {data?.active && <ActiveCallPanel key={data.active.id} call={data.active} />}
      </div>
      {callBack && (
        <DialerDialog
          name={callBack.customer ?? undefined}
          number={callBack.number}
          leadId={callBack.lead_id ?? undefined}
          onClose={() => setCallBack(undefined)}
        />
      )}
    </Page>
  );
}
