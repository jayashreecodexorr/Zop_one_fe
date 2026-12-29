import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog';
import { notify } from '@/shared/utils/notify';
import { useDeleteCalendarEventMutation } from '../calendar.api';
import { DELETE_TEXT, POPOVER_TEXT } from '../calendar.constants';
import type { DeleteEventDialogProps } from '../calendar-props.types';

export function DeleteEventDialog({ event, onClose }: DeleteEventDialogProps) {
  const [remove, { isLoading, error }] = useDeleteCalendarEventMutation();

  return (
    <ConfirmDialog
      title={DELETE_TEXT.TITLE}
      confirmLabel={POPOVER_TEXT.DELETE}
      isDanger
      isLoading={isLoading}
      error={error?.message}
      onConfirm={() =>
        void remove(event.id).then((result) => {
          if (result.error) return;
          notify.success(POPOVER_TEXT.DELETED);
          onClose();
        })
      }
      onClose={onClose}
    >
      <p>
        <strong>{event.title}</strong> {DELETE_TEXT.BODY}
      </p>
    </ConfirmDialog>
  );
}
