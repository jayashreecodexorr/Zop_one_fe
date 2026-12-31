import { baseApi } from '@/services/base-api';
import type { TableColumn } from '@/shared/types/table-column.types';
import { notify } from '@/shared/utils/notify';
import { CUSTOM_COLUMNS_TEXT } from './views.constants';
import type {
  CreateCustomColumnDto,
  CustomValues,
  DeleteCustomColumnArgs,
  ListColumns,
  ListKey,
  RenameCustomColumnArgs,
  SaveColumnsDto,
  SaveCustomValueDto,
} from './views.types';

const viewsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getColumns: build.query<ListColumns, ListKey>({
      query: (list) => ({ url: '/views/columns', params: { list } }),
      providesTags: (_result, _error, list) => [{ type: 'ListColumns', id: list }],
    }),
    saveColumns: build.mutation<ListColumns, SaveColumnsDto>({
      query: (body) => ({ url: '/views/columns', method: 'PUT', body }),
      invalidatesTags: (_result, _error, { list }) => [{ type: 'ListColumns', id: list }],
      // At once, so several switches in a row build on each other
      onQueryStarted: async ({ list, selected }, { dispatch, queryFulfilled }) => {
        const patch = dispatch(
          viewsApi.util.updateQueryData('getColumns', list, (columns) => {
            columns.selected = selected;
          }),
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
          notify.error(CUSTOM_COLUMNS_TEXT.NOT_SAVED);
        }
      },
    }),
    createCustomColumn: build.mutation<TableColumn, CreateCustomColumnDto>({
      query: (body) => ({ url: '/views/custom-columns', method: 'POST', body }),
      invalidatesTags: (result, _error, { list }) =>
        result ? [{ type: 'ListColumns', id: list }] : [],
    }),
    renameCustomColumn: build.mutation<TableColumn, RenameCustomColumnArgs>({
      query: ({ key, label }) => ({
        url: `/views/custom-columns/${key}`,
        method: 'PATCH',
        body: { label },
      }),
      invalidatesTags: (result, _error, { list }) =>
        result ? [{ type: 'ListColumns', id: list }] : [],
    }),
    deleteCustomColumn: build.mutation<null, DeleteCustomColumnArgs>({
      query: ({ key }) => ({ url: `/views/custom-columns/${key}`, method: 'DELETE' }),
      invalidatesTags: (_result, error, { list }) =>
        error ? [] : [{ type: 'ListColumns', id: list }],
    }),
    getCustomValues: build.query<CustomValues, ListKey>({
      query: (list) => ({ url: '/views/custom-values', params: { list } }),
      providesTags: ['CustomValue'],
    }),
    /** The cell shows the new value at once, and the old one again when it could not be saved. */
    saveCustomValue: build.mutation<null, SaveCustomValueDto>({
      query: (body) => ({ url: '/views/custom-values', method: 'PUT', body }),
      onQueryStarted: async ({ list, row_id: rowId, key, value }, { dispatch, queryFulfilled }) => {
        const patch = dispatch(
          viewsApi.util.updateQueryData('getCustomValues', list, (values) => {
            values[rowId] = { ...values[rowId], [key]: value };
          }),
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
          notify.error(CUSTOM_COLUMNS_TEXT.NOT_SAVED);
        }
      },
    }),
  }),
});

export const {
  useGetColumnsQuery,
  useSaveColumnsMutation,
  useCreateCustomColumnMutation,
  useRenameCustomColumnMutation,
  useDeleteCustomColumnMutation,
  useGetCustomValuesQuery,
  useSaveCustomValueMutation,
} = viewsApi;
