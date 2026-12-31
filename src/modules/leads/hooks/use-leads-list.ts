import { useAppSelector } from '@/store/hooks';
import { useGetLeadsQuery } from '../leads.api';

/** The open page of leads for the tab, filters and sort order. */
export function useLeadsList() {
  const { tab, filters, linkFilters, sort, page, limit, isReady } = useAppSelector(
    (state) => state.leads,
  );
  // Until the filter of a link is known, so the list does not load twice
  return useGetLeadsQuery(
    { ...filters, ...linkFilters, tab, sort, page, limit },
    { skip: !isReady },
  );
}
