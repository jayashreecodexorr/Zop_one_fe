import { useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { SearchSelectField } from '@/shared/components/ui/search-select';
import { VALIDATION_TEXT } from '@/shared/constants/validation.constants';
import { notify } from '@/shared/utils/notify';
import { useAddOption, useLeadOptions } from '../../hooks/use-lead-options';
import { useUpdateLeadMutation } from '../../leads.api';
import { CLOSE_LEAD, DETAIL_TEXT } from './lead-detail.constants';
import type { CloseLeadDialogProps } from './lead-detail.types';

/** Marks the lead as lost or junk; a reason is required. */
export function CloseLeadDialog({ lead, status, onClose }: CloseLeadDialogProps) {
  const { title, text, reasons, done } = CLOSE_LEAD[status];
  const [reason, setReason] = useState('');
  const { labelOf, optionsOf } = useLeadOptions();
  const addReason = useAddOption(reasons);
  const [isChecked, setIsChecked] = useState(false);
  const [updateLead, { isLoading, error }] = useUpdateLeadMutation();

  return (
    <FormDialog
      title={title}
      submitLabel={title}
      error={error}
      isBusy={isLoading}
      onSubmit={(event) => {
        event.preventDefault();
        setIsChecked(true);
        if (!reason) return;
        // The lead keeps the text, so its history does not change with the list
        const body = { status_code: status, status_reason: labelOf(reasons, reason) };
        void updateLead({ id: lead.id, body }).then(({ data }) => {
          if (!data) return;
          notify.success(done);
          onClose();
        });
      }}
      onClose={onClose}
    >
      <p className="text-muted">{text}</p>
      <SearchSelectField
        label={DETAIL_TEXT.REASON}
        placeholder={DETAIL_TEXT.REASON}
        options={optionsOf(reasons)}
        value={reason}
        onChange={setReason}
        onAdd={addReason}
        error={isChecked && !reason ? VALIDATION_TEXT.REQUIRED : undefined}
      />
    </FormDialog>
  );
}
