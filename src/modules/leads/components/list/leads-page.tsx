'use client';

import { Page } from '@/shared/components/ui/page';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { StatCard } from '@/shared/components/ui/stat-card';
import { Tabs } from '@/shared/components/ui/tabs';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useUrlPreset } from '../../hooks/use-url-preset';
import { useGetLeadStatsQuery } from '../../leads.api';
import { LEAD_STAT_CARDS, LEAD_TABS, LEADS_TEXT } from '../../leads.constants';
import { tabChanged } from '../../leads.slice';
import { LeadFiltersBar } from './lead-filters-bar';
import { LeadResults } from './lead-results';

export function LeadsPage() {
  useUrlPreset();
  const dispatch = useAppDispatch();
  const tab = useAppSelector((state) => state.leads.tab);
  const { data: stats } = useGetLeadStatsQuery();

  return (
    <Page isFitted>
      <div className="grid shrink-0 grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-6">
        {LEAD_STAT_CARDS.map(({ key, ...card }) => (
          <StatCard
            key={key}
            {...card}
            value={stats ? stats[key] : <Skeleton className="my-1 h-4 w-10" />}
          />
        ))}
      </div>
      <Tabs
        label={LEADS_TEXT.TABS}
        items={LEAD_TABS.map(({ value, label, statKey }) => ({
          value,
          label,
          count: stats?.[statKey],
        }))}
        value={tab}
        onChange={(value) => dispatch(tabChanged(value))}
      />
      <LeadFiltersBar owners={stats?.owners ?? []} />
      <LeadResults />
    </Page>
  );
}
