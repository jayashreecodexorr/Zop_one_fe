import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useCan } from '@/modules/auth';
import { Button } from '@/shared/components/ui/button';
import { ErrorState } from '@/shared/components/ui/empty-state';
import { IconButton } from '@/shared/components/ui/icon-button';
import { RowsSkeleton } from '@/shared/components/ui/skeletons';
import type { TableColumn } from '@/shared/types/table-column.types';
import { useGetColumnsQuery, useSaveColumnsMutation } from '../views.api';
import { CUSTOM_COLUMNS_TEXT, CUSTOM_TYPES } from '../views.constants';
import type { CustomColumnDialogState, CustomColumnListProps } from '../views.types';
import { ColumnSwitch } from './column-switch';
import { CustomColumnForm } from './custom-column-form';
import { DeleteCustomColumn } from './delete-custom-column';

/** The columns of one section: a switch shows each in the table; managers also add their own. */
export function CustomColumnList({ section: { value: list, label: name } }: CustomColumnListProps) {
  const { data, error, refetch } = useGetColumnsQuery(list);
  const [saveColumns] = useSaveColumnsMutation();
  const canManage = useCan('dealership.manage');
  const [dialog, setDialog] = useState<CustomColumnDialogState>();
  const close = () => setDialog(undefined);

  if (!data) {
    return (
      <div className="p-4">
        {error ? (
          <ErrorState message={error.message} onRetry={() => void refetch()} />
        ) : (
          <RowsSkeleton rows={8} />
        )}
      </div>
    );
  }
  const custom = data.available.filter((column) => column.is_custom);
  const standard = data.available.filter((column) => !column.is_custom);
  const { selected } = data;
  const switchOf = (column: TableColumn) => (
    <ColumnSwitch
      column={column}
      isOn={selected.includes(column.key)}
      onChange={(isOn) =>
        void saveColumns({
          list,
          selected: isOn ? [...selected, column.key] : selected.filter((key) => key !== column.key),
        })
      }
    />
  );

  return (
    <section className="flex min-h-0 flex-col gap-3 overflow-y-auto p-4 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-subheading font-bold">
          {name} <span className="text-muted font-medium">/ {CUSTOM_COLUMNS_TEXT.CUSTOM}</span>
        </h3>
        {canManage && (
          <Button size="sm" onClick={() => setDialog({ kind: 'form' })}>
            <Plus size={14} />
            {CUSTOM_COLUMNS_TEXT.ADD}
          </Button>
        )}
      </div>
      {custom.length > 0 ? (
        <ul className="border-line divide-line divide-y rounded-xl border">
          {custom.map((column) => (
            <li key={column.key} className="flex h-11 items-center gap-2 pr-2 pl-3">
              <span className="min-w-0 flex-1 truncate font-medium">{column.label}</span>
              <span className="text-muted text-xs">
                {CUSTOM_TYPES.find(({ value }) => value === column.type)?.label}
              </span>
              {canManage && (
                <>
                  <IconButton
                    icon={Pencil}
                    iconSize={15}
                    label={`${CUSTOM_COLUMNS_TEXT.EDIT} ${column.label}`}
                    onClick={() => setDialog({ kind: 'form', column })}
                  />
                  <IconButton
                    icon={Trash2}
                    iconSize={15}
                    label={`${CUSTOM_COLUMNS_TEXT.DELETE} ${column.label}`}
                    onClick={() => setDialog({ kind: 'delete', column })}
                    className="text-danger"
                  />
                </>
              )}
              {switchOf(column)}
            </li>
          ))}
        </ul>
      ) : (
        <p className="border-line text-muted rounded-xl border border-dashed px-3 py-6 text-center">
          {CUSTOM_COLUMNS_TEXT.EMPTY}
        </p>
      )}
      <h3 className="text-subheading mt-2 font-bold">{CUSTOM_COLUMNS_TEXT.STANDARD}</h3>
      <ul className="grid gap-x-3 gap-y-1.5 lg:grid-cols-2">
        {standard.map((column) => (
          <li
            key={column.key}
            className="border-line flex h-11 items-center gap-2 rounded-xl border pr-2 pl-3"
          >
            <span className="min-w-0 flex-1 truncate font-medium">{column.label}</span>
            {switchOf(column)}
          </li>
        ))}
      </ul>
      <p className="text-muted text-xs">{CUSTOM_COLUMNS_TEXT.HINT}</p>
      {dialog?.kind === 'form' && (
        <CustomColumnForm list={list} column={dialog.column} onClose={close} />
      )}
      {dialog?.kind === 'delete' && dialog.column && (
        <DeleteCustomColumn list={list} column={dialog.column} onClose={close} />
      )}
    </section>
  );
}
