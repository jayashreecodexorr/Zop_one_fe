import type { LeadFilters, LeadListArgs, LeadSort, LeadSortKey } from './leads.types';

export const DEFAULT_SORT: LeadSort = '-last_activity';

/** Ascending, then descending, then the newest activity first again. */
export const nextSortOf = (current: LeadSort, key: LeadSortKey): LeadSort => {
  if (current === key) return `-${key}`;
  return current === `-${key}` && current !== DEFAULT_SORT ? DEFAULT_SORT : key;
};

/** Query of GET /leads: the values of one filter with commas between them, empty filters left out. */
export const listParamsOf = (args: LeadListArgs): Record<string, string> =>
  Object.fromEntries(
    Object.entries(args).flatMap(([key, value]) => {
      const text = Array.isArray(value) ? value.join(',') : String(value ?? '');
      return text ? [[key, text]] : [];
    }),
  );

export const hasFilters = (filters: LeadFilters): boolean =>
  Object.values<readonly string[] | undefined>({ ...filters }).some(
    (values) => values !== undefined && values.length > 0,
  );
