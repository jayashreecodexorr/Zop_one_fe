import { describe, expect, it } from 'vitest';
import type { QuoteInput } from './quote.types';
import { calculateQuote, monthlyPayment } from './quote.utils';

/** The quote of the brief: 2024 Honda Civic EX with a 2019 Toyota Corolla LE traded in. */
const CIVIC: QuoteInput = {
  price: 27995,
  admin_fee: 699,
  discount: 500,
  trade_in_name: '2019 Toyota Corolla LE',
  trade_in_value: 12000,
  tax_rate: 13,
  down_payment: 2000,
  term_months: 60,
  apr_percent: 6.99,
  frequency: 'bi_weekly',
};

describe('calculateQuote', () => {
  it('taxes the price less the trade-in', () => {
    const totals = calculateQuote(CIVIC);
    expect(totals.subtotal).toBe(28194);
    expect(totals.taxable).toBe(16194);
    expect(totals.tax).toBe(2105.22);
    expect(totals.total).toBe(18299.22);
  });

  it('finances the total less the down payment, paid bi-weekly', () => {
    const totals = calculateQuote(CIVIC);
    expect(totals.financed).toBe(16299.22);
    expect(totals.payment).toBe(148.92);
  });

  it('quotes monthly and weekly from the same monthly payment', () => {
    expect(calculateQuote({ ...CIVIC, frequency: 'monthly' }).payment).toBe(322.67);
    expect(calculateQuote({ ...CIVIC, frequency: 'weekly' }).payment).toBe(74.46);
  });

  it('never taxes below zero when the trade-in is worth more', () => {
    const totals = calculateQuote({ ...CIVIC, trade_in_value: 40000 });
    expect(totals.taxable).toBe(0);
    expect(totals.total).toBe(0);
    expect(totals.payment).toBe(0);
  });
});

describe('monthlyPayment', () => {
  it('splits the principal evenly at 0%', () => {
    expect(monthlyPayment(12000, 0, 60)).toBe(200);
  });

  it('is zero without a principal or a term', () => {
    expect(monthlyPayment(0, 6.99, 60)).toBe(0);
    expect(monthlyPayment(1000, 6.99, 0)).toBe(0);
  });
});
