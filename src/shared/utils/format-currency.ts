const CURRENCY = new Intl.NumberFormat('en-CA', {
  style: 'currency',
  currency: 'CAD',
  currencyDisplay: 'narrowSymbol',
  maximumFractionDigits: 0,
});
const NUMBER = new Intl.NumberFormat('en-CA');

export const formatCurrency = (amount: number): string => CURRENCY.format(amount);

const AMOUNT = new Intl.NumberFormat('en-CA', {
  style: 'currency',
  currency: 'CAD',
  currencyDisplay: 'narrowSymbol',
  trailingZeroDisplay: 'stripIfInteger',
});

/** With cents only when there are any: $27,995 and $1,943.35. */
export const formatAmount = (amount: number): string => AMOUNT.format(amount);

export const formatNumber = (value: number): string => NUMBER.format(value);
