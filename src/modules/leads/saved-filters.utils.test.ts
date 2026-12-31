import { describe, expect, it } from 'vitest';
import { ALL_LEADS_VIEW, isSameView } from './saved-filters.utils';

describe('isSameView', () => {
  it('does not mind empty filters or the order of the values', () => {
    expect(isSameView(ALL_LEADS_VIEW, { ...ALL_LEADS_VIEW, filters: { status: [] } })).toBe(true);
    expect(
      isSameView(
        { ...ALL_LEADS_VIEW, filters: { status: ['working', 'sold'], follow_up: ['overdue'] } },
        { ...ALL_LEADS_VIEW, filters: { follow_up: ['overdue'], status: ['sold', 'working'] } },
      ),
    ).toBe(true);
  });

  it('sees another tab, sort or value', () => {
    expect(isSameView(ALL_LEADS_VIEW, { ...ALL_LEADS_VIEW, tab: 'mine' })).toBe(false);
    expect(isSameView(ALL_LEADS_VIEW, { ...ALL_LEADS_VIEW, sort: 'name' })).toBe(false);
    expect(isSameView(ALL_LEADS_VIEW, { ...ALL_LEADS_VIEW, filters: { status: ['sold'] } })).toBe(
      false,
    );
  });
});
