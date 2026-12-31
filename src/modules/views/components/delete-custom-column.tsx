import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog';
import { notify } from '@/shared/utils/notify';
import { useDeleteCustomColumnMutation } from '../views.api';
import { CUSTOM_COLUMNS_TEXT } from '../views.constants';
import type { DeleteCustomColumnProps } from '../views.types';

export function DeleteCustomColumn({ list, column, onClose }: DeleteCustomColumnProps) {
  const [deleteColumn, { isLoading, error }] = useDeleteCustomColumnMutation();

  const confirm = async () => {
    const result = await deleteColumn({ list, key: column.key });
    if (result.error) return;
    notify.success(CUSTOM_COLUMNS_TEXT.DELETED);
    onClose();
  };

  return (
    <ConfirmDialog
      title={CUSTOM_COLUMNS_TEXT.DELETE_TITLE}
      confirmLabel={CUSTOM_COLUMNS_TEXT.DELETE}
      isDanger
      isLoading={isLoading}
      error={error?.message}
      onConfirm={() => void confirm()}
      onClose={onClose}
    >
      <p>
        <strong>{column.label}</strong> {CUSTOM_COLUMNS_TEXT.DELETE_HINT}
      </p>
    </ConfirmDialog>
  );
}
