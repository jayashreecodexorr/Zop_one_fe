import { useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { VALIDATION_TEXT } from '@/shared/constants/validation.constants';
import { notify } from '@/shared/utils/notify';
import { useUpdateLeadMutation } from '../../leads.api';
import { CLOSE_LEAD, DETAIL_TEXT } from './lead-detail.constants';
import type { CloseLeadDialogProps } from './lead-detail.types';

/** Marks the lead as lost or junk; a reason is required. */
export function CloseLeadDialog({ lead, status, onClose }: CloseLeadDialogProps) {
  const { title, text, reasons, done } = CLOSE_LEAD[status];
  const [reason, setReason] = useState('');
  const [isChecked, setIsChecked] = useState(false);
  const [updateLead, { isLoading, error }] = useUpdateLeadMutation();

  return (
    <FormDialog
      title={title}
      submitLabel={title}
      error={error}
      isDisabled={isLoading}
      onSubmit={(event) => {
        event.preventDefault();
        setIsChecked(true);
        if (!reason) return;
        void updateLead({ id: lead.id, body: { status_code: status, status_reason: reason } }).then(
          ({ data }) => {
            if (!data) return;
            notify.success(done);
            onClose();
          },
        );
      }}
      onClose={onClose}
    >
      <p className="text-muted">{text}</p>
      <SelectField
        label={DETAIL_TEXT.REASON}
        placeholder={DETAIL_TEXT.REASON}
        options={reasons.map((value) => ({ value, label: value }))}
        value={reason}
        onChange={setReason}
      />
      {isChecked && !reason && <p className="text-danger text-xs">{VALIDATION_TEXT.REQUIRED}</p>}
    </FormDialog>
  );
}
