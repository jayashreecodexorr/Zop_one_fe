import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog';
import { notify } from '@/shared/utils/notify';
import { useDeleteTenantMutation, useSetTenantStatusMutation } from '../platform.api';
import { CONFIRM_COPY } from '../platform.constants';
import type { TenantActionDialogProps } from '../platform.types';

/** Suspends, activates or deletes a dealership after asking. Deleting is a soft delete. */
export function TenantActionDialog({ tenant, action, onDone, onClose }: TenantActionDialogProps) {
  const [setStatus, statusResult] = useSetTenantStatusMutation();
  const [deleteTenant, deleteResult] = useDeleteTenantMutation();
  const { isLoading, error } = action === 'Delete' ? deleteResult : statusResult;
  const { title, text, done } = CONFIRM_COPY[action];
  const { id, name } = tenant;

  const handleConfirm = async () => {
    const result =
      action === 'Delete'
        ? await deleteTenant(id)
        : await setStatus({
            id,
            body: { status: action === 'Suspend' ? 'SUSPENDED' : 'ACTIVE' },
          });
    if (result.error) return;
    notify.success(done);
    onClose();
    onDone?.();
  };

  return (
    <ConfirmDialog
      title={title}
      confirmLabel={action}
      isDanger={action !== 'Activate'}
      isLoading={isLoading}
      error={error?.message}
      onConfirm={() => void handleConfirm()}
      onClose={onClose}
    >
      <strong>{name}</strong> {text}
    </ConfirmDialog>
  );
}
