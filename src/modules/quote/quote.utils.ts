import type { PaymentFrequency, QuoteInput, QuoteTotals } from './quote.types';

const MONTHS_IN_YEAR = 12;
const PERCENT = 100;

/** Payments in a year; the dealership quotes bi-weekly and weekly as the monthly payment spread over them. */
const PAYMENTS_IN_YEAR: Readonly<Record<PaymentFrequency, number>> = {
  monthly: 12,
  bi_weekly: 26,
  weekly: 52,
};

const cents = (amount: number): number => Math.round(amount * PERCENT) / PERCENT;

/** The monthly payment that pays back `principal` over `months` at `aprPercent` a year. */
export const monthlyPayment = (principal: number, aprPercent: number, months: number): number => {
  if (principal <= 0 || months <= 0) return 0;
  const rate = aprPercent / PERCENT / MONTHS_IN_YEAR;
  if (rate === 0) return principal / months;
  return (principal * rate) / (1 - (1 + rate) ** -months);
};

/** Every number of the quote, rounded to cents as the customer sees them. */
export const calculateQuote = (input: QuoteInput): QuoteTotals => {
  const subtotal = input.price + input.admin_fee - input.discount;
  const taxable = Math.max(0, subtotal - input.trade_in_value);
  const tax = cents((taxable * input.tax_rate) / PERCENT);
  const total = cents(taxable + tax);
  const financed = cents(Math.max(0, total - input.down_payment));
  const monthly = monthlyPayment(financed, input.apr_percent, input.term_months);
  const payment = cents((monthly * MONTHS_IN_YEAR) / PAYMENTS_IN_YEAR[input.frequency]);
  return { subtotal: cents(subtotal), taxable: cents(taxable), tax, total, financed, payment };
};
