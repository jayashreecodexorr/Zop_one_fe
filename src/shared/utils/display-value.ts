import type { SelectOption } from '../types/common.types';
import { formatAmount, formatCurrency, formatNumber } from './format-currency';
import { formatDay } from './format-date';

const EMPTY = '—';

export const moneyOrDash = (amount: number | null): string =>
  amount === null ? EMPTY : formatCurrency(amount);

/** Money that was paid, with its cents. */
export const amountOrDash = (amount: number | null): string =>
  amount === null ? EMPTY : formatAmount(amount);

/** An odometer; a dash when it is not known. */
export const kmOrDash = (km: number | null): string =>
  km === null ? EMPTY : `${formatNumber(km)} km`;

/** A YYYY-MM-DD day or a date-time, shown as Dec 18, 2026. */
export const dayOrDash = (day: string | null): string =>
  day ? formatDay(day.length === 10 ? `${day}T00:00` : day) : EMPTY;

export const textOrDash = (text: string | null | undefined): string => text || EMPTY;

export const labelOf = <T extends string>(
  options: readonly SelectOption<T>[],
  value: T | null,
): string => textOrDash(options.find((option) => option.value === value)?.label);

/** Empty text is null; anything else must be a number of at least 0. */
export const numberOf = (text: string): number | null => {
  const value = Number(text.replace(/[$,\s]/g, ''));
  return text.trim() === '' || Number.isNaN(value) || value < 0 ? null : value;
};

/** A number as the text of a form field; null is empty. */
export const textOf = (value: number | null): string => (value === null ? '' : String(value));
