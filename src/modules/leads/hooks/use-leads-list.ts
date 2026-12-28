import { useAppSelector } from '@/store/hooks';
import { useGetLeadsQuery } from '../leads.api';

/** The open page of leads for the tab, filters and sort order. */
export function useLeadsList() {
  const { tab, filters, sort, page, limit } = useAppSelector((state) => state.leads);
  return useGetLeadsQuery({ ...filters, tab, sort, page, limit });
}
