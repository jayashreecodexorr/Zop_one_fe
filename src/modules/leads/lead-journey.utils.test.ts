import { describe, expect, it } from 'vitest';
import { workOf } from './lead-journey.utils';

describe('workOf', () => {
  it('follows the rule, and the code of a step without one', () => {
    expect(workOf({ code: 'finance-first-visit', auto_rule: 'customer_checked_in' })).toBe('visit');
    expect(workOf({ code: 'only-sell-appraised', auto_rule: null })).toBe('only-sell-appraised');
    expect(workOf({ code: 'visit' })).toBe('visit');
  });
});
