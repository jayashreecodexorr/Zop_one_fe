import { http } from 'msw';
import type {
  CreateCustomColumnDto,
  CustomValues,
  ListKey,
  SaveCustomValueDto,
} from '@/modules/views';
import type { ApiError, ApiSuccess } from '@/shared/types/api.types';
import { isListKey } from '../data/columns.data';
import {
  columnsOfList,
  FILL_PERMISSIONS,
  isCustomType,
  isCustomValue,
  readCustomColumns,
  readCustomValues,
  saveCustomColumns,
  saveCustomValues,
  toTableColumn,
} from '../data/custom-columns.data';
import { can } from '../data/scope.data';
import { isTextList, readDemo, saveDemo } from '../demo-store';
import { apiUrl, created, failure, notFound, success } from '../mock-utils';
import type { KeyParams, MockCustomColumn } from '../mocks.types';
import { columnsKeyOf } from './views.handlers';

const URL_CUSTOM = apiUrl('/views/custom-columns');
const URL_VALUES = apiUrl('/views/custom-values');
const NAME_MAX = 40;

const labelError = (list: ListKey, label: unknown, key?: string) => {
  const text = typeof label === 'string' ? label.trim().toLowerCase() : '';
  if (!text || text.length > NAME_MAX) return failure('VALIDATION_FAILED', 'Enter a column name');
  return columnsOfList(list).some((item) => item.key !== key && item.label.toLowerCase() === text)
    ? failure('ALREADY_EXISTS', 'This table already has a column with this name')
    : undefined;
};

/** The columns the dealership adds to its tables, and what is filled in them. */
export const customColumnsHandlers = [
  http.post<never, CreateCustomColumnDto>(URL_CUSTOM, async ({ request }) => {
    if (!can(request, 'dealership.manage')) return failure('FORBIDDEN');
    const { list, label, type } = await request.json();
    if (!isListKey(list) || !isCustomType(type)) return failure('VALIDATION_FAILED');
    const error = labelError(list, label);
    if (error) return error;
    const column: MockCustomColumn = {
      list,
      key: `custom_${crypto.randomUUID()}`,
      label: label.trim(),
      type,
    };
    saveCustomColumns([...readCustomColumns(), column]);
    // Whoever adds a column wants to see it, also with columns of their own choice
    const chosen = readDemo(columnsKeyOf(request, list));
    if (isTextList(chosen)) saveDemo(columnsKeyOf(request, list), [...chosen, column.key]);
    return created(toTableColumn(column), 'Column added');
  }),
  http.patch<KeyParams, Pick<CreateCustomColumnDto, 'label'>>(
    `${URL_CUSTOM}/:key`,
    async ({ params, request }) => {
      if (!can(request, 'dealership.manage')) return failure('FORBIDDEN');
      const all = readCustomColumns();
      const column = all.find(({ key }) => key === params.key);
      if (!column) return notFound();
      const { label } = await request.json();
      const error = labelError(column.list, label, column.key);
      if (error) return error;
      const changed = { ...column, label: label.trim() };
      saveCustomColumns(all.map((item) => (item.key === changed.key ? changed : item)));
      return success(toTableColumn(changed), 'Column renamed');
    },
  ),
  http.delete<KeyParams>(`${URL_CUSTOM}/:key`, ({ params, request }) => {
    if (!can(request, 'dealership.manage')) return failure('FORBIDDEN');
    const all = readCustomColumns();
    const column = all.find(({ key }) => key === params.key);
    if (!column) return notFound();
    saveCustomColumns(all.filter((item) => item !== column));
    saveCustomValues(
      column.list,
      Object.fromEntries(
        Object.entries(readCustomValues(column.list)).map(([id, values]) => [
          id,
          Object.fromEntries(Object.entries(values).filter(([key]) => key !== column.key)),
        ]),
      ),
    );
    return success(null, 'Column deleted');
  }),
  http.get<never, never, ApiSuccess<CustomValues> | ApiError>(URL_VALUES, ({ request }) => {
    const list = new URL(request.url).searchParams.get('list');
    return isListKey(list) ? success(readCustomValues(list)) : failure('VALIDATION_FAILED');
  }),
  http.put<never, SaveCustomValueDto>(URL_VALUES, async ({ request }) => {
    const { list, row_id: rowId, key, value } = await request.json();
    if (!isListKey(list) || !isCustomValue(value)) {
      return failure('VALIDATION_FAILED');
    }
    if (!can(request, FILL_PERMISSIONS[list])) return failure('FORBIDDEN');
    if (!readCustomColumns().some((item) => item.list === list && item.key === key)) {
      return notFound();
    }
    const values = readCustomValues(list);
    saveCustomValues(list, { ...values, [rowId]: { ...values[rowId], [key]: value } });
    return success(null, 'Value saved');
  }),
];
