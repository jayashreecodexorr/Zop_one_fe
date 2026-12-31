import { http } from 'msw';
import type { CreateSavedFilterDto, UpdateSavedFilterDto } from '@/modules/saved-filters';
import { isRecord } from '@/shared/utils/is-record';
import { crmUserOf } from '../data/users.data';
import { readDemo, saveDemo } from '../demo-store';
import { apiUrl, created, failure, notFound, success } from '../mock-utils';
import type { IdParams, MockSavedFilter } from '../mocks.types';

const NAME_MAX = 40;

const isSavedFilter = (value: unknown): value is MockSavedFilter =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.name === 'string' &&
  isRecord(value.filters);

/** The first saved filters were only of the leads and have no list. */
const isOfList = (filter: MockSavedFilter, list: string | null | undefined): boolean =>
  (filter.list ?? 'leads') === (list ?? 'leads');

/** Every user has their own saved filters. */
const keyOf = (request: Request): string => `saved-filters:${crmUserOf(request).id}`;

const filtersOf = (request: Request): MockSavedFilter[] => {
  const saved = readDemo(keyOf(request));
  return Array.isArray(saved) ? saved.filter(isSavedFilter) : [];
};

const nameError = (all: MockSavedFilter[], name: string, id?: string) => {
  const text = name.trim().toLowerCase();
  if (!text || text.length > NAME_MAX) return failure('VALIDATION_FAILED', 'Enter a name');
  return all.some((filter) => filter.id !== id && filter.name.toLowerCase() === text)
    ? failure('ALREADY_EXISTS', 'You have a filter with this name')
    : undefined;
};

/** Saves the list with the changed filter in it. */
const store = (request: Request, all: MockSavedFilter[], changed: MockSavedFilter): void => {
  const isNew = !all.some(({ id }) => id === changed.id);
  const next = isNew ? [...all, changed] : all.map((f) => (f.id === changed.id ? changed : f));
  saveDemo(keyOf(request), next);
};

/** The filters of the leads and of the inventory that the user saved. */
export const savedFiltersHandlers = [
  http.get(apiUrl('/saved-filters'), ({ request }) => {
    const list = new URL(request.url).searchParams.get('list');
    return success(filtersOf(request).filter((filter) => isOfList(filter, list)));
  }),
  http.post<never, CreateSavedFilterDto>(apiUrl('/saved-filters'), async ({ request }) => {
    const dto = await request.json();
    const all = filtersOf(request);
    const error = nameError(
      all.filter((filter) => isOfList(filter, dto.list)),
      dto.name,
    );
    if (error) return error;
    const filter: MockSavedFilter = {
      ...dto,
      id: crypto.randomUUID(),
      name: dto.name.trim(),
      visibility: 'private',
    };
    store(request, all, filter);
    return created(filter, 'Filter saved');
  }),
  http.patch<IdParams, UpdateSavedFilterDto>(
    apiUrl('/saved-filters/:id'),
    async ({ params, request }) => {
      const dto = await request.json();
      const all = filtersOf(request);
      const filter = all.find(({ id }) => id === params.id);
      if (!filter) return notFound();
      const error =
        dto.name === undefined
          ? undefined
          : nameError(
              all.filter((item) => isOfList(item, filter.list)),
              dto.name,
              filter.id,
            );
      if (error) return error;
      const changed = { ...filter, ...dto };
      store(request, all, changed);
      return success(changed, 'Filter saved');
    },
  ),
  http.delete<IdParams>(apiUrl('/saved-filters/:id'), ({ params, request }) => {
    const all = filtersOf(request);
    if (!all.some(({ id }) => id === params.id)) return notFound();
    saveDemo(
      keyOf(request),
      all.filter(({ id }) => id !== params.id),
    );
    return success(null, 'Filter deleted');
  }),
];
