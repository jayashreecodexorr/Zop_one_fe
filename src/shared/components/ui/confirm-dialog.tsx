import { COMMON_TEXT } from '../../constants/text.constants';
import { Button } from './button';
import { Dialog } from './dialog';
import { FormError } from './form';
import type { ConfirmDialogProps } from './ui.types';

/** Asks before an action that is hard to undo. */
export function ConfirmDialog({
  title,
  confirmLabel,
  isDanger = false,
  isLoading,
  error,
  onConfirm,
  onClose,
  children,
}: ConfirmDialogProps) {
  return (
    <Dialog title={title} onClose={onClose}>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">{children}</div>
        <FormError message={error} />
        <footer className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            {COMMON_TEXT.CANCEL}
          </Button>
          <Button
            variant={isDanger ? 'danger' : 'primary'}
            disabled={isLoading}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </footer>
      </div>
    </Dialog>
  );
}
