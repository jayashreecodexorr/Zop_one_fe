'use client';

import { useAppRouter } from '@/shared/hooks/use-app-router';
import { useCallback, useState } from 'react';
import { useCan } from '@/modules/auth';
import { ErrorState } from '@/shared/components/ui/empty-state';
import { Page } from '@/shared/components/ui/page';
import { Tabs } from '@/shared/components/ui/tabs';
import { useGetOpportunitiesQuery } from '../opportunities.api';
import { OPPORTUNITY_TABS, OPPORTUNITY_TEXT } from '../opportunities.constants';
import type {
  BoardMode,
  LeadDialogTarget,
  OpportunitiesPageProps,
  OpportunityFilters,
  OpportunityView,
} from '../opportunities.types';
import { LeadActionDialog } from './lead-action-dialog';
import { LostTable } from './lost-table';
import { OpportunityBoard } from './opportunity-board';
import { OpportunityTable } from './opportunity-table';
import { OpportunityToolbar } from './opportunity-toolbar';

export function OpportunitiesPage({ tab: chosen }: OpportunitiesPageProps) {
  const router = useAppRouter();
  const canViewAll = useCan('leads.viewAll');
  const tab = chosen ?? (canViewAll ? 'all' : 'mine');
  const [filters, setFilters] = useState<OpportunityFilters>({});
  const [mode, setMode] = useState<BoardMode>('board');
  const [dialog, setDialog] = useState<LeadDialogTarget | null>(null);
  const view: OpportunityView = tab === 'all' && canViewAll ? 'all' : 'mine';
  const args = { view, ...filters };
  const { data, currentData: board, error, refetch } = useGetOpportunitiesQuery(args);
  const changeFilters = useCallback((next: OpportunityFilters) => setFilters(next), []);

  return (
    <Page isFitted>
      <Tabs
        label={OPPORTUNITY_TEXT.TABS}
        items={OPPORTUNITY_TABS.filter(({ value }) => value !== 'all' || canViewAll).map(
          ({ value, label }) => ({ value, label, count: data?.tabs[value] ?? undefined }),
        )}
        value={tab}
        onChange={(value) => {
          const next = OPPORTUNITY_TABS.find((item) => item.value === value);
          if (next) router.push(next.href);
        }}
      />
      {tab === 'lost' ? (
        <LostTable />
      ) : (
        <>
          <OpportunityToolbar
            view={view}
            filters={filters}
            onChange={changeFilters}
            mode={mode}
            onModeChange={setMode}
          />
          {error && !board && <ErrorState message={error.message} onRetry={() => void refetch()} />}
          {(board ?? !error) && mode === 'board' && (
            <OpportunityBoard board={board} args={args} onOpenDialog={setDialog} />
          )}
          {(board ?? !error) && mode !== 'board' && <OpportunityTable board={board} />}
        </>
      )}
      {dialog && <LeadActionDialog target={dialog} onClose={() => setDialog(null)} />}
    </Page>
  );
}
