'use client';

import { CalendarCheck, Download, Eye, Target, TrendingUp, Users } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useCan } from '@/modules/auth';
import { useLeadOptions } from '@/modules/leads';
import { Button } from '@/shared/components/ui/button';
import { ErrorState } from '@/shared/components/ui/empty-state';
import { Page } from '@/shared/components/ui/page';
import { FilterSelect } from '@/shared/components/ui/select';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { CardSkeleton, RowsSkeleton } from '@/shared/components/ui/skeletons';
import { StatCard } from '@/shared/components/ui/stat-card';
import { Tabs } from '@/shared/components/ui/tabs';
import { ROUTES } from '@/shared/constants/routes.constants';
import { useGetReportQuery } from '../reports.api';
import { RANGE_OPTIONS, REPORT_TABS, REPORTS_TEXT } from '../reports.constants';
import type { ReportRange, ReportsPageProps } from '../reports.types';
import { csvOf, downloadCsv } from '../reports.utils';
import { ActivityTab, SourcesTab } from './report-tables';
import { FunnelTab } from './funnel-tab';
import { SalesTab } from './sales-tab';

/** Location comes from the sidebar; range and salesperson are filters of the page. */
export function ReportsPage({ tab }: ReportsPageProps) {
  const router = useRouter();
  const canSeeTeam = useCan('reports.team');
  const { labelOf } = useLeadOptions();
  const [range, setRange] = useState<ReportRange>('this_month');
  const [ownerId, setOwnerId] = useState<string>();
  const {
    data: loaded,
    currentData: data,
    error,
    refetch,
  } = useGetReportQuery({ range, owner_id: ownerId });
  const value = (text: string | number | undefined) =>
    text ?? <Skeleton className="my-1 h-4 w-10" />;
  const kpis = data?.kpis;

  return (
    <Page>
      <div className="flex flex-wrap items-center gap-2">
        <FilterSelect
          label={REPORTS_TEXT.RANGE}
          options={RANGE_OPTIONS}
          value={range}
          onChange={(next) => setRange(next ?? 'this_month')}
        />
        {canSeeTeam && (
          <FilterSelect
            label={REPORTS_TEXT.SALESPERSON}
            options={(loaded?.salespeople ?? []).map(({ id, name }) => ({
              value: id,
              label: name,
            }))}
            value={ownerId}
            onChange={setOwnerId}
          />
        )}
        <Button
          variant="outline"
          size="sm"
          className="ml-auto"
          disabled={!data}
          onClick={() => {
            if (!data) return;
            const csv = csvOf(data, tab, (source) => labelOf('lead_source', source));
            downloadCsv(`report-${tab}-${range}.csv`, csv);
          }}
        >
          <Download size={14} />
          {REPORTS_TEXT.EXPORT}
        </Button>
      </div>
      {!canSeeTeam && <p className="text-muted text-xs">{REPORTS_TEXT.OWN_ONLY}</p>}
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-5">
        <StatCard
          label={REPORTS_TEXT.SOLD}
          value={value(kpis && `${kpis.sold}/${kpis.target}`)}
          icon={Target}
          tone="success"
        />
        <StatCard
          label={REPORTS_TEXT.LEADS}
          value={value(kpis?.leads)}
          icon={Users}
          tone="primary"
        />
        <StatCard
          label={REPORTS_TEXT.APPOINTMENTS}
          value={value(kpis?.appointments)}
          icon={CalendarCheck}
          tone="info"
        />
        <StatCard
          label={REPORTS_TEXT.SHOW_RATE}
          value={value(kpis && `${kpis.show_rate}%`)}
          icon={Eye}
          tone="warning"
        />
        <StatCard
          label={REPORTS_TEXT.CLOSE_RATE}
          value={value(kpis && `${kpis.close_rate}%`)}
          icon={TrendingUp}
          tone="neutral"
        />
      </div>
      <Tabs
        label={REPORTS_TEXT.TABS}
        items={REPORT_TABS}
        value={tab}
        onChange={(next) =>
          router.replace(next === 'sales' ? ROUTES.REPORTS : `${ROUTES.REPORTS}/${next}`)
        }
      />
      {error && !data && <ErrorState message={error.message} onRetry={() => void refetch()} />}
      {!error && !data && (
        <CardSkeleton>
          <RowsSkeleton rows={7} />
        </CardSkeleton>
      )}
      {data && tab === 'sales' && <SalesTab report={data} />}
      {data && tab === 'sources' && <SourcesTab report={data} />}
      {data && tab === 'funnel' && <FunnelTab report={data} />}
      {data && tab === 'activity' && <ActivityTab report={data} />}
    </Page>
  );
}
