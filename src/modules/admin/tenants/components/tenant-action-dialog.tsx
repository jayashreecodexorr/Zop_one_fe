import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog';
import { notify } from '@/shared/utils/notify';
import { useSetTenantStatusMutation } from '../tenants.api';
import { CONFIRM_COPY, STATUS_ACTIONS } from '../tenants.constants';
import type { TenantActionDialogProps } from '../tenants.types';

/** Deactivates, activates or deletes a dealership after asking. A delete also asks for its name. */
export function TenantActionDialog({ tenant, action, onClose }: TenantActionDialogProps) {
  const [setStatus, { isLoading, error }] = useSetTenantStatusMutation();
  const { title, text, done } = CONFIRM_COPY[action];
  const { id, name } = tenant;

  const handleConfirm = async () => {
    const result = await setStatus({ id, body: { action: STATUS_ACTIONS[action] } });
    if (result.error) return;
    notify.success(done);
    onClose();
  };

  return (
    <ConfirmDialog
      title={title}
      confirmLabel={action}
      isDanger={action !== 'Activate'}
      confirmText={action === 'Delete' ? name : undefined}
      isLoading={isLoading}
      error={error?.message}
      onConfirm={() => void handleConfirm()}
      onClose={onClose}
    >
      <strong>{name}</strong> {text}
    </ConfirmDialog>
  );
}
