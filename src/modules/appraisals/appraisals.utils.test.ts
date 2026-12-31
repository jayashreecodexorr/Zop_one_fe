import { describe, expect, it } from 'vitest';
import { isLienComplete, lienFormOf, photoCaptions } from './appraisals.utils';

describe('isLienComplete', () => {
  const lien = lienFormOf(undefined);

  it('needs the lender of a financed or leased vehicle', () => {
    expect(isLienComplete(lien)).toBe(true);
    expect(isLienComplete({ ...lien, ownership_status: 'financed' })).toBe(false);
    expect(isLienComplete({ ...lien, ownership_status: 'leased', lender_name: 'TD' })).toBe(true);
  });

  it('verifies only with the amount, the date and the statement', () => {
    const verified = {
      ...lien,
      verification_status: 'verified' as const,
      payoff_amount: '5000',
      payoff_valid_until: '2026-12-31',
    };
    expect(isLienComplete(verified)).toBe(false);
    expect(isLienComplete({ ...verified, payoff_statement_id: 'file-1' })).toBe(true);
  });
});

describe('photoCaptions', () => {
  it('numbers only the sides with several photos', () => {
    const photo = (view: 'front' | 'damage', position: number) => ({
      id: String(position),
      view_code: view,
      position,
      url: null,
    });
    const photos = [photo('front', 0), photo('damage', 1), photo('damage', 2)];
    expect(photoCaptions(photos, (view) => view)).toEqual(['front', 'damage 1', 'damage 2']);
  });
});
