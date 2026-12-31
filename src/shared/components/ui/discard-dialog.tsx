import { COMMON_TEXT } from '../../constants/text.constants';
import { ConfirmDialog } from './confirm-dialog';
import type { DiscardDialogProps } from './confirm-dialog.types';

/** Asked when an editor with unsaved changes is closed. */
export function DiscardDialog({ onDiscard, onClose }: DiscardDialogProps) {
  return (
    <ConfirmDialog
      title={COMMON_TEXT.DISCARD_TITLE}
      confirmLabel={COMMON_TEXT.DISCARD}
      isDanger
      isLoading={false}
      error={undefined}
      onConfirm={onDiscard}
      onClose={onClose}
    >
      <p>{COMMON_TEXT.DISCARD_HINT}</p>
    </ConfirmDialog>
  );
}
