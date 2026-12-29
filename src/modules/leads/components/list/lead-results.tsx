import { UsersRound } from 'lucide-react';
import { EmptyState, ErrorState } from '@/shared/components/ui/empty-state';
import { MOBILE_QUERY } from '@/shared/constants/breakpoints.constants';
import { useMediaQuery } from '@/shared/hooks/use-media-query';
import { useAppSelector } from '@/store/hooks';
import { useLeadsList } from '../../hooks/use-leads-list';
import { LEADS_TEXT } from '../../leads.constants';
import { LeadCard } from './lead-card';
import { LeadListSkeleton } from './lead-list-skeleton';
import { LeadPagination } from './lead-pagination';
import { LeadTable } from './lead-table';

/** One card: the rows scroll inside it, the page buttons stay at its bottom. */
const BOX = 'border-line rounded-card flex min-h-0 flex-1 flex-col overflow-hidden border bg-white';

export function LeadResults() {
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const view = useAppSelector((state) => state.leads.view);
  const { data, currentData, error, isFetching, refetch } = useLeadsList();

  if (error) return <ErrorState message={error.message} onRetry={() => void refetch()} />;
  const isGrid = isMobile || view === 'grid';
  if (!data || (!currentData && data.items.length === 0)) {
    return (
      <div className={BOX}>
        <LeadListSkeleton isGrid={isGrid} />
      </div>
    );
  }
  if (data.items.length === 0) {
    return <EmptyState icon={UsersRound} title={LEADS_TEXT.EMPTY} hint={LEADS_TEXT.EMPTY_HINT} />;
  }

  return (
    <div aria-busy={isFetching} className={BOX}>
      {!currentData && <LeadListSkeleton isGrid={isGrid} />}
      {currentData && isGrid && (
        <div className="grid min-h-0 flex-1 content-start gap-2 overflow-y-auto p-2 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {currentData.items.map((lead) => (
            <LeadCard key={lead.id} lead={lead} />
          ))}
        </div>
      )}
      {currentData && !isGrid && <LeadTable leads={currentData.items} />}
      <div className="border-line shrink-0 border-t px-3 py-1.5">
        <LeadPagination list={data} isFetching={isFetching} />
      </div>
    </div>
  );
}
