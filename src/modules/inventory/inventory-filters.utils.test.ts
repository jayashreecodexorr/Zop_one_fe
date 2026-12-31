import { describe, expect, it } from 'vitest';
import {
  ALL_VIEW,
  argsOf,
  canSaveView,
  clearedOf,
  closedWhenEmpty,
  filtersOf,
  isSameView,
  openedOf,
  queryOf,
  viewOf,
  withoutGroup,
} from './inventory-filters.utils';

const PAGE = filtersOf({
  status: 'in_stock',
  min_price: '20000',
  sort: '-year',
  saved: 'one',
  search: 'civic',
});

describe('inventory filters', () => {
  it('keeps the sort and the saved filter in the URL, and leaves out a wrong sort', () => {
    expect(queryOf(PAGE)).toBe(
      '?status=in_stock&search=civic&min_price=20000&sort=-year&saved=one',
    );
    expect(filtersOf({ sort: 'colour' }).sort).toBeUndefined();
    expect(argsOf(PAGE)).not.toHaveProperty('saved');
  });

  it('saves and opens a view without the search', () => {
    const view = viewOf(PAGE);
    expect(view).not.toHaveProperty('filters.search');
    expect(queryOf(openedOf(view, 'rav4', 'two'))).toBe(
      '?status=in_stock&search=rav4&min_price=20000&sort=-year&saved=two',
    );
    expect(
      isSameView(view, { filters: { min_price: 20000, tab: 'in_stock' }, sort: '-year' }),
    ).toBe(true);
  });

  it('closes the saved filter only when no filter is left', () => {
    const part = withoutGroup(PAGE, 'price');
    expect(closedWhenEmpty(part).saved).toBe('one');
    expect(closedWhenEmpty(withoutGroup(part, 'status')).saved).toBeUndefined();
    expect(clearedOf(PAGE)).toEqual({ tab: 'all', search: 'civic', sort: '-year' });
  });

  it('offers Save only for a change', () => {
    expect(canSaveView(PAGE, viewOf(PAGE))).toBe(false);
    expect(canSaveView(withoutGroup(PAGE, 'price'), viewOf(PAGE))).toBe(true);
    expect(canSaveView(PAGE, undefined)).toBe(true);
    expect(canSaveView(openedOf(ALL_VIEW, 'civic'), undefined)).toBe(false);
  });
});
