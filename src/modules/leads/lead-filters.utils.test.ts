import { describe, expect, it } from 'vitest';
import { DEFAULT_SORT, listParamsOf, nextSortOf } from './lead-filters.utils';

describe('listParamsOf', () => {
  it('joins several values and leaves out empty filters', () => {
    const params = listParamsOf({
      tab: 'all',
      sort: 'name',
      page: 2,
      limit: 50,
      status: ['working', 'attempted_1'],
      source: [],
      journey: undefined,
    });
    expect(params).toEqual({
      tab: 'all',
      sort: 'name',
      page: '2',
      limit: '50',
      status: 'working,attempted_1',
    });
  });
});

describe('nextSortOf', () => {
  it('goes from ascending to descending and back to the default', () => {
    expect(nextSortOf(DEFAULT_SORT, 'name')).toBe('name');
    expect(nextSortOf('name', 'name')).toBe('-name');
    expect(nextSortOf('-name', 'name')).toBe(DEFAULT_SORT);
  });

  it('turns the default column around', () => {
    expect(nextSortOf(DEFAULT_SORT, 'last_activity')).toBe('last_activity');
    expect(nextSortOf('last_activity', 'last_activity')).toBe(DEFAULT_SORT);
  });
});
