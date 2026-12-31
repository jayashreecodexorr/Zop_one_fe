import { ActionMenu } from '@/shared/components/ui/action-menu';
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog';
import { APPLICANT_FORM_TEXT as TEXT, ROW_ACTIONS } from '../applicant-form.constants';
import type { RemoveRowDialogProps, RowMenuProps } from './applicant-form.types';

/** The 3 dots of a saved address or job. */
export function RowMenu({ label, onEdit, onRemove }: RowMenuProps) {
  return (
    <ActionMenu
      label={`${TEXT.ACTIONS} ${label}`}
      actions={[ROW_ACTIONS.EDIT, ROW_ACTIONS.REMOVE]}
      onSelect={(action) => (action === ROW_ACTIONS.EDIT ? onEdit() : onRemove())}
    />
  );
}

export function RemoveRowDialog({ name, ...props }: RemoveRowDialogProps) {
  return (
    <ConfirmDialog {...props} confirmLabel={ROW_ACTIONS.REMOVE} isDanger>
      <p>
        {TEXT.REMOVED_PREFIX} <strong>{name}</strong> {TEXT.REMOVED_SUFFIX}
      </p>
    </ConfirmDialog>
  );
}
