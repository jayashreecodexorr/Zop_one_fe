import { Pagination } from '@/shared/components/ui/pagination';
import { useAppDispatch } from '@/store/hooks';
import { LEADS_TEXT } from '../../leads.constants';
import { limitChanged, pageOpened } from '../../leads.slice';
import type { LeadPaginationProps } from './lead-list.types';

export function LeadPagination({ list, isFetching }: LeadPaginationProps) {
  const dispatch = useAppDispatch();

  return (
    <Pagination
      list={list}
      unit={LEADS_TEXT.UNIT}
      isFetching={isFetching}
      onPageChange={(value) => dispatch(pageOpened(value))}
      onLimitChange={(value) => dispatch(limitChanged(value))}
    />
  );
}
