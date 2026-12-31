import { useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { TextAreaField } from '@/shared/components/ui/text-area-field';
import { notify } from '@/shared/utils/notify';
import { useSetQuoteStatusMutation } from '../quote.api';
import { NOTES_MAX, QUOTE_TEXT as TEXT, STATUS_ACTIONS } from '../quote.constants';
import type { ResponseDialogProps } from '../quote.types';

/** The answer of the customer to the presented numbers, with what they said. */
export function ResponseDialog({ version, status, onClose }: ResponseDialogProps) {
  const [notes, setNotes] = useState('');
  const [setStatus, { isLoading, error }] = useSetQuoteStatusMutation();

  return (
    <FormDialog
      title={`${TEXT.ANSWER}: ${STATUS_ACTIONS[status]}`}
      submitLabel="Save"
      error={error}
      isBusy={isLoading}
      onSubmit={(event) => {
        event.preventDefault();
        void setStatus({
          id: version.id,
          status,
          ...(notes.trim() && { response_notes: notes.trim() }),
        }).then(({ data }) => {
          if (!data) return;
          notify.success(TEXT.STATUS_SAVED);
          onClose();
        });
      }}
      onClose={onClose}
    >
      <TextAreaField
        label={TEXT.ANSWER_NOTES}
        maxLength={NOTES_MAX}
        value={notes}
        onChange={({ target }) => setNotes(target.value)}
      />
    </FormDialog>
  );
}
