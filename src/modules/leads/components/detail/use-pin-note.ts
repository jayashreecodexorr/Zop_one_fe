import { notify } from '@/shared/utils/notify';
import { useUpdateLeadNoteMutation } from '../../lead-notes.api';
import { NOTES_TEXT } from './lead-detail.constants';

/** Pins or unpins a note of the lead; used by the notes tab and the conversation. */
export function usePinNote(leadId: string) {
  const [updateNote, { isLoading }] = useUpdateLeadNoteMutation();
  const pin = (id: string, isPinned: boolean) => {
    void updateNote({ lead_id: leadId, id, body: { is_pinned: isPinned } }).then(({ error }) =>
      error
        ? notify.error(error.message)
        : notify.success(isPinned ? NOTES_TEXT.PIN_SAVED : NOTES_TEXT.UNPIN_SAVED),
    );
  };
  return { pin, isPinning: isLoading };
}
