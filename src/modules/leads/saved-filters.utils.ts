import { DEFAULT_SORT } from './lead-filters.utils';
import type { SavedFilterView } from './saved-filters.types';

/** The list without any filter. */
export const ALL_LEADS_VIEW: SavedFilterView = { tab: 'all', filters: {}, sort: DEFAULT_SORT };

/** The same text for the same view: empty filters and the order of the values do not count. */
const textOf = ({ tab, filters, sort }: SavedFilterView): string => {
  const all = Object.entries<readonly string[] | undefined>({ ...filters });
  const chosen = all.flatMap(([key, values]) =>
    values && values.length > 0 ? [`${key}=${[...values].sort().join(',')}`] : [],
  );
  return [tab, sort, ...chosen.sort()].join('|');
};

export const isSameView = (first: SavedFilterView, second: SavedFilterView): boolean =>
  textOf(first) === textOf(second);
