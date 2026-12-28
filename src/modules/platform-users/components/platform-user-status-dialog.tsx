import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog';
import { notify } from '@/shared/utils/notify';
import { useSetPlatformUserStatusMutation } from '../platform-users.api';
import { PLATFORM_USERS_TEXT } from '../platform-users.constants';
import type { PlatformUserStatusDialogProps } from '../platform-users.types';

/** Asks before a super admin loses access. The last active one, or yourself, cannot be deactivated. */
export function PlatformUserStatusDialog({ user, onClose }: PlatformUserStatusDialogProps) {
  const [setStatus, { isLoading, error }] = useSetPlatformUserStatusMutation();

  const handleConfirm = async () => {
    const result = await setStatus({ id: user.id, body: { status: 'INACTIVE' } });
    if (result.error) return;
    notify.success(PLATFORM_USERS_TEXT.DEACTIVATED);
    onClose();
  };

  return (
    <ConfirmDialog
      title={PLATFORM_USERS_TEXT.DEACTIVATE_TITLE}
      confirmLabel={PLATFORM_USERS_TEXT.DEACTIVATE}
      isDanger
      isLoading={isLoading}
      error={error?.message}
      onConfirm={() => void handleConfirm()}
      onClose={onClose}
    >
      <strong>{user.name}</strong> {PLATFORM_USERS_TEXT.DEACTIVATE_TEXT}
    </ConfirmDialog>
  );
}
