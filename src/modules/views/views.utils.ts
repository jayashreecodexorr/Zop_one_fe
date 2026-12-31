import {
  dayOrDash,
  amountOrDash,
  numberOf,
  textOf,
  textOrDash,
} from '@/shared/utils/display-value';
import type { TableColumn } from '@/shared/types/table-column.types';
import type { ListColumns } from './views.types';

/** The shown columns in order; a key without a column, for example of a deleted field, is left out. */
export const shownColumnsOf = ({ available, selected }: ListColumns): TableColumn[] =>
  selected.flatMap((key) => available.find((column) => column.key === key) ?? []);

/** What the cell of a custom column shows. */
export const customValueText = (type: TableColumn['type'], value: string): string => {
  if (type === 'date') return dayOrDash(value);
  return type === 'money' ? amountOrDash(numberOf(value)) : textOrDash(value);
};

/** The value as it is saved: a number without anything around it, a text without outer spaces. */
export const cleanCustomValue = (type: TableColumn['type'], value: string): string =>
  type === 'number' || type === 'money' ? textOf(numberOf(value)) : value.trim();

/** The columns of a list that nobody changed. */
export const defaultKeysOf = (available: readonly TableColumn[]): string[] =>
  available.filter((column) => column.is_default || column.is_required).map(({ key }) => key);

export const isSameOrder = (first: readonly string[], second: readonly string[]): boolean =>
  first.length === second.length && first.every((key, index) => key === second[index]);
