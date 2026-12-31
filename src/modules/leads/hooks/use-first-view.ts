import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { viewOpened } from '../leads.slice';
import { ALL_LEADS_VIEW } from '../saved-filters.utils';

/**
 * Opens the list with every lead the first time and after a refresh. A link with its own filter wins,
 * and coming back to the page keeps the filters as they were.
 */
export function useFirstView(): void {
  const params = useSearchParams();
  const dispatch = useAppDispatch();
  const isReady = useAppSelector((state) => state.leads.isReady);

  useEffect(() => {
    if (!isReady && params.size === 0) {
      dispatch(viewOpened({ ...ALL_LEADS_VIEW, savedFilterId: null }));
    }
  }, [isReady, params, dispatch]);
}
