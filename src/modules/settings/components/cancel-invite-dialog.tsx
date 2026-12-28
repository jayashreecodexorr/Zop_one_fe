import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog';
import { notify } from '@/shared/utils/notify';
import { useCancelInviteMutation } from '../settings.api';
import { SETTINGS_TEXT } from '../settings.constants';
import type { CancelInviteDialogProps } from '../settings.types';

export function CancelInviteDialog({ member, onClose }: CancelInviteDialogProps) {
  const [cancel, { isLoading, error }] = useCancelInviteMutation();

  return (
    <ConfirmDialog
      title={SETTINGS_TEXT.CANCEL_TITLE}
      confirmLabel={SETTINGS_TEXT.CANCEL_INVITE}
      isDanger
      isLoading={isLoading}
      error={error?.message}
      onConfirm={() =>
        void cancel(member.id).then(({ error: failed }) => {
          if (failed) return;
          notify.success(SETTINGS_TEXT.CANCELLED);
          onClose();
        })
      }
      onClose={onClose}
    >
      <p>
        <span className="font-medium">{member.name}</span> ({member.email})
      </p>
      <p className="text-muted">{SETTINGS_TEXT.CANCEL_TEXT}</p>
    </ConfirmDialog>
  );
}
