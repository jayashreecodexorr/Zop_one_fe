import { useGetColumnsQuery, useGetCustomValuesQuery } from './views.api';
import type { CustomFields, ListKey } from './views.types';

/** The custom columns of a list as fields of one record; without `rowId` it is a new record. */
export const useCustomFields = (list: ListKey, rowId?: string): CustomFields => {
  const { data } = useGetColumnsQuery(list);
  // Every column of the dealership, also one the user turned off in the table
  const columns = data?.available.filter((column) => column.is_custom) ?? [];
  const isSkipped = rowId === undefined || columns.length === 0;
  const { data: values } = useGetCustomValuesQuery(list, { skip: isSkipped });
  // Saved values that are still loading must not look empty
  if (rowId !== undefined && !values) return { columns: [], values: {} };
  return { columns, values: (rowId !== undefined && values?.[rowId]) || {} };
};
