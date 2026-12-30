import { describe, expect, it } from 'vitest';
import { NEW_FEE, NEW_OPTION, NEW_PRODUCT } from './quote.constants';
import type { QuoteForm } from './quote.types';
import { quoteBodyOf, withoutOption } from './quote.utils';

const FORM: QuoteForm = {
  purchase_type: 'finance',
  selling_price: '27995.50',
  appraisal_id: '',
  tax_profile_id: 'tax-1',
  licensing: '',
  down_payment: '2000',
  expires_on: '',
  lines: [{ ...NEW_FEE, label: ' Admin fee ', amount: '699' }],
  options: [{ ...NEW_OPTION, rate_percent: '6.99' }],
  selected_option: 0,
};

describe('quoteBodyOf', () => {
  it('turns the typed text into the numbers of the body', () => {
    expect(quoteBodyOf(FORM)).toMatchObject({
      selling_price: 27995.5,
      appraisal_id: null,
      licensing: 0,
      down_payment: 2000,
      lines: [{ charge_type: 'other_fees', category: null, label: 'Admin fee', amount: 699 }],
      options: [{ lender_id: null, rate_percent: 6.99, term_months: 60 }],
      selected_option: 0,
    });
  });

  it('sends no loan for a cash purchase', () => {
    expect(quoteBodyOf({ ...FORM, purchase_type: 'cash' })).toMatchObject({
      down_payment: 0,
      options: [],
      selected_option: null,
    });
  });

  it('waits until every required value is there', () => {
    expect(quoteBodyOf({ ...FORM, selling_price: '' })).toBeUndefined();
    expect(quoteBodyOf({ ...FORM, options: [NEW_OPTION] })).toBeUndefined();
    const product = { ...NEW_PRODUCT, label: 'Warranty', amount: '10' };
    expect(quoteBodyOf({ ...FORM, lines: [product] })).toBeUndefined();
    const fee = { ...NEW_FEE, label: 'Delivery' };
    expect(quoteBodyOf({ ...FORM, lines: [fee] })).toBeUndefined();
    expect(quoteBodyOf({ ...FORM, lines: [{ ...fee, is_selected: false }] })).toBeDefined();
  });
});

describe('withoutOption', () => {
  const form = { ...FORM, options: [NEW_OPTION, NEW_OPTION, NEW_OPTION], selected_option: 1 };

  it('keeps the choice on the same option', () => {
    expect(withoutOption(form, 0).selected_option).toBe(0);
    expect(withoutOption(form, 2).selected_option).toBe(1);
    expect(withoutOption(form, 1).selected_option).toBeNull();
  });
});
