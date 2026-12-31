import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { hasFilters } from '../lead-filters.utils';
import { viewOpened, viewSaved } from '../leads.slice';
import { useGetLeadFiltersQuery } from '../saved-filters.api';
import type { SavedFilterView } from '../saved-filters.types';
import { ALL_LEADS_VIEW, isSameView } from '../saved-filters.utils';

/** The saved filters of the leads, the open one, and whether the bar shows something else by now. */
export function useSavedFilter() {
  const dispatch = useAppDispatch();
  const { data: saved = [] } = useGetLeadFiltersQuery();
  const { tab, filters, sort, savedFilterId } = useAppSelector((state) => state.leads);
  const open = saved.find(({ id }) => id === savedFilterId);
  const view: SavedFilterView = { tab, filters, sort };

  return {
    menu: { saved, openId: open?.id },
    view,
    canSave: !isSameView(view, open ?? ALL_LEADS_VIEW) && (!!open || hasFilters(filters)),
    openFilter: (id?: string) => {
      const next = saved.find((filter) => filter.id === id);
      const { tab: nextTab, filters: nextFilters, sort: nextSort } = next ?? ALL_LEADS_VIEW;
      dispatch(
        viewOpened({
          tab: nextTab,
          filters: nextFilters,
          sort: nextSort,
          savedFilterId: next?.id ?? null,
        }),
      );
    },
    markSaved: (id: string) => dispatch(viewSaved(id)),
  };
}
