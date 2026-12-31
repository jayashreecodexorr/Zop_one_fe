import { useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { notify } from '@/shared/utils/notify';
import { useLeadOptions } from '../../hooks/use-lead-options';
import { useUpdateRequestedItemMutation } from '../../lead-items.api';
import { ITEM_REASON_MAX, ITEMS_WITH_REASON, PROFILE_TEXT } from '../../lead-profile.constants';
import type { ItemDialogProps, RequestedStatus } from '../../lead-profile.types';

/** Checks a document the customer sent, or changes its due date; rejected and waived need a reason. */
export function ItemDialog({ lead, item, onClose }: ItemDialogProps) {
  const [status, setStatus] = useState<RequestedStatus>(
    item.status === 'missing' ? 'requested' : item.status,
  );
  const [dueOn, setDueOn] = useState(item.due_on ?? '');
  const [reason, setReason] = useState(item.reason ?? '');
  const [updateItem, { isLoading, error }] = useUpdateRequestedItemMutation();
  const { optionsOf } = useLeadOptions();
  const needsReason = ITEMS_WITH_REASON.includes(status);

  return (
    <FormDialog
      title={`${PROFILE_TEXT.ITEM_TITLE}: ${item.label}`}
      submitLabel={PROFILE_TEXT.SAVE}
      error={error}
      isBusy={isLoading}
      isDisabled={needsReason && !reason.trim()}
      onSubmit={(event) => {
        event.preventDefault();
        const body = { status, due_on: dueOn || null, reason: needsReason ? reason.trim() : null };
        void updateItem({ id: item.id, lead_id: lead.id, body }).then(({ data }) => {
          if (!data) return;
          notify.success(PROFILE_TEXT.ITEM_SAVED);
          onClose();
        });
      }}
      onClose={onClose}
    >
      <SelectField
        label={PROFILE_TEXT.ITEM_STATUS}
        options={optionsOf('requested_item_status', status)}
        value={status}
        onChange={(next) => next && setStatus(next)}
      />
      <TextField
        type="date"
        label={PROFILE_TEXT.ITEM_DUE}
        value={dueOn}
        onChange={({ target }) => setDueOn(target.value)}
      />
      {needsReason && (
        <TextField
          label={PROFILE_TEXT.ITEM_REASON}
          isRequired
          maxLength={ITEM_REASON_MAX}
          value={reason}
          onChange={({ target }) => setReason(target.value)}
        />
      )}
    </FormDialog>
  );
}
