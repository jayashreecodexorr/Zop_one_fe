import { http } from 'msw';
import type { ListColumns, ListKey, SaveColumnsDto } from '@/modules/views';
import type { ApiError, ApiSuccess } from '@/shared/types/api.types';
import { cleanSelection, defaultKeysOf, isListKey } from '../data/columns.data';
import { columnsOfList } from '../data/custom-columns.data';
import { crmUserOf } from '../data/users.data';
import { isTextList, readDemo, saveDemo } from '../demo-store';
import { apiUrl, failure, success } from '../mock-utils';

const URL_COLUMNS = apiUrl('/views/columns');
const UNKNOWN_LIST = 'This list has no columns to choose';

/** Every user has their own columns. */
export const columnsKeyOf = (request: Request, list: ListKey): string =>
  `columns:${crmUserOf(request).id}:${list}`;

const columnsOf = (request: Request, list: ListKey): ListColumns => {
  const saved = readDemo(columnsKeyOf(request, list));
  const available = columnsOfList(list);
  return {
    available,
    selected: isTextList(saved) ? cleanSelection(available, saved) : defaultKeysOf(available),
  };
};

/** The columns the user chose for each list. */
export const viewsHandlers = [
  http.get<never, never, ApiSuccess<ListColumns> | ApiError>(URL_COLUMNS, ({ request }) => {
    const list = new URL(request.url).searchParams.get('list');
    return isListKey(list)
      ? success(columnsOf(request, list))
      : failure('VALIDATION_FAILED', UNKNOWN_LIST);
  }),
  http.put<never, SaveColumnsDto>(URL_COLUMNS, async ({ request }) => {
    const { list, selected } = await request.json();
    if (!isListKey(list) || !isTextList(selected)) {
      return failure('VALIDATION_FAILED', UNKNOWN_LIST);
    }
    saveDemo(columnsKeyOf(request, list), cleanSelection(columnsOfList(list), selected));
    return success(columnsOf(request, list));
  }),
];
