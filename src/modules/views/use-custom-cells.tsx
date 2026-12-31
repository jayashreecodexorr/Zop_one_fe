import { useCan } from '@/modules/auth';
import type { TableCells } from '@/shared/components/ui/data-table.types';
import type { TableColumn } from '@/shared/types/table-column.types';
import { CustomCell } from './components/custom-cell';
import { useGetCustomValuesQuery, useSaveCustomValueMutation } from './views.api';
import { COLUMN_LISTS } from './views.constants';
import type { ListKey } from './views.types';

/** The cells of the custom columns of a table, which the user fills in place. */
export const useCustomCells = <T,>(
  list: ListKey,
  columns: readonly TableColumn[],
  idOf: (row: T) => string,
): TableCells<T> => {
  const custom = columns.filter((column) => column.is_custom);
  const canEdit = useCan(COLUMN_LISTS.find(({ value }) => value === list)?.editPermission ?? []);
  const { data: values } = useGetCustomValuesQuery(list, { skip: custom.length === 0 });
  const [saveValue] = useSaveCustomValueMutation();

  return Object.fromEntries(
    custom.map((column) => [
      column.key,
      (row: T) => (
        <CustomCell
          column={column}
          value={values?.[idOf(row)]?.[column.key] ?? ''}
          canEdit={canEdit && values !== undefined}
          onSave={(value) => void saveValue({ list, row_id: idOf(row), key: column.key, value })}
        />
      ),
    ]),
  );
};
