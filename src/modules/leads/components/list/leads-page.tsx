'use client';

import { Page } from '@/shared/components/ui/page';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { StatCard } from '@/shared/components/ui/stat-card';
import { useFirstView } from '../../hooks/use-first-view';
import { useUrlPreset } from '../../hooks/use-url-preset';
import { useGetLeadStatsQuery } from '../../leads.api';
import { LEAD_STAT_CARDS } from '../../leads.constants';
import { LeadFiltersBar } from './lead-filters-bar';
import { LeadListHeader } from './lead-list-header';
import { LeadResults } from './lead-results';

export function LeadsPage() {
  useUrlPreset();
  useFirstView();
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
      <LeadListHeader stats={stats} />
      <LeadFiltersBar stats={stats} />
      <LeadResults />
    </Page>
  );
}
