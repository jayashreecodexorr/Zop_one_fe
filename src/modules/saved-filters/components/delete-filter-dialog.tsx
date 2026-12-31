import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog';
import { notify } from '@/shared/utils/notify';
import { useDeleteSavedFilterMutation } from '../saved-filters.api';
import { SAVED_FILTER_TEXT } from '../saved-filters.constants';
import type { DeleteFilterDialogProps } from '../saved-filters.types';

/** Asks before a saved filter goes away. */
export function DeleteFilterDialog({ filter, onDeleted, onClose }: DeleteFilterDialogProps) {
  const [deleteFilter, { isLoading, error }] = useDeleteSavedFilterMutation();

  const confirm = async () => {
    const result = await deleteFilter(filter.id);
    if (result.error) return;
    onDeleted();
    notify.success(SAVED_FILTER_TEXT.DELETED);
    onClose();
  };

  return (
    <ConfirmDialog
      title={SAVED_FILTER_TEXT.DELETE_TITLE}
      confirmLabel={SAVED_FILTER_TEXT.DELETE}
      isDanger
      isLoading={isLoading}
      error={error?.message}
      onConfirm={() => void confirm()}
      onClose={onClose}
    >
      <p>
        <strong>{filter.name}</strong> {SAVED_FILTER_TEXT.DELETE_HINT}
      </p>
    </ConfirmDialog>
  );
}
