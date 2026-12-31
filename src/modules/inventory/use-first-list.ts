import { useEffect, useRef } from 'react';
import { ROUTES } from '@/shared/constants/routes.constants';
import { useAppRouter } from '@/shared/hooks/use-app-router';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import type { InventoryFilters } from './inventory-filters.types';
import { queryOf } from './inventory-filters.utils';
import { listKept } from './inventory.slice';

/** True when the browser loaded this page again with its refresh button. */
const isRefreshed = (): boolean =>
  performance.getEntriesByType('navigation').some((entry) => {
    const isReload = entry instanceof PerformanceNavigationTiming && entry.type === 'reload';
    return isReload && new URL(entry.name).pathname === ROUTES.INVENTORY;
  });

/**
 * What the page opens with: every vehicle after a refresh, the filters of a link, or the list as it
 * was left. False while the URL still has to change, so the list does not load twice.
 */
export function useFirstList(filters: InventoryFilters): boolean {
  const router = useAppRouter();
  const dispatch = useAppDispatch();
  const { query: kept, isOpened } = useAppSelector((state) => state.inventory);
  const query = queryOf(filters);
  const keptQuery = queryOf({ ...filters, search: '' });
  /** The query to open with; null once the page has it. */
  const wanted = useRef<string | null>(undefined);

  useEffect(() => {
    if (wanted.current === undefined) {
      const first = !isOpened && isRefreshed() ? '' : query;
      wanted.current = isOpened ? query || kept : first;
      if (wanted.current !== query) router.replace(`${ROUTES.INVENTORY}${wanted.current}`);
    }
    // The answer of router.replace is still on its way
    if (wanted.current !== null && wanted.current !== query) return;
    wanted.current = null;
    dispatch(listKept(keptQuery));
  }, [isOpened, kept, query, keptQuery, router, dispatch]);

  return isOpened && kept === keptQuery;
}
