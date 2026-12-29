'use client';

import { useAppRouter } from '@/shared/hooks/use-app-router';
import { ErrorState } from '@/shared/components/ui/empty-state';
import { Page } from '@/shared/components/ui/page';
import { Tabs } from '@/shared/components/ui/tabs';
import { useGetDealsQuery } from '../deals.api';
import { DEAL_TABS, DEALS_TEXT } from '../deals.constants';
import type { DealsPageProps } from '../deals.types';
import { DealBoard } from './deal-board';
import { DealKpiStrip } from './deal-kpi-strip';
import { DealTable } from './deal-table';

export function DealsPage({ status, focus }: DealsPageProps) {
  const router = useAppRouter();
  const { data, currentData: list, error, refetch } = useGetDealsQuery(status);

  return (
    <Page isFitted>
      <DealKpiStrip list={list} />
      <Tabs
        label={DEALS_TEXT.TABS}
        items={DEAL_TABS.map(({ value, label }) => ({ value, label, count: data?.tabs[value] }))}
        value={status}
        onChange={(value) => {
          const next = DEAL_TABS.find((item) => item.value === value);
          if (next) router.push(next.href);
        }}
      />
      {error && !list && <ErrorState message={error.message} onRetry={() => void refetch()} />}
      {(list ?? !error) && status === 'open' && <DealBoard list={list} focus={focus} />}
      {(list ?? !error) && status !== 'open' && <DealTable list={list} status={status} />}
    </Page>
  );
}
