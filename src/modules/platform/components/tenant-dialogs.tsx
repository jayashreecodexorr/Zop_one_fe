import dynamic from 'next/dynamic';
import type { TenantDialogsProps } from '../platform.types';

const TenantDialog = dynamic(() => import('./tenant-dialog').then((file) => file.TenantDialog));
const TenantActionDialog = dynamic(() =>
  import('./tenant-action-dialog').then((file) => file.TenantActionDialog),
);

/** The form and confirm dialogs of the list and the details page; loaded when first opened. */
export function TenantDialogs({ dialog, onClose, onDeleted }: TenantDialogsProps) {
  if (dialog?.type === 'form') {
    return <TenantDialog id={dialog.id ?? undefined} onClose={onClose} />;
  }
  if (dialog?.type === 'confirm') {
    return (
      <TenantActionDialog
        tenant={dialog.tenant}
        action={dialog.action}
        onClose={onClose}
        onDone={dialog.action === 'Delete' ? onDeleted : undefined}
      />
    );
  }
  return null;
}
