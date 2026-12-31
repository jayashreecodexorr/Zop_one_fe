import { useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { TextField } from '@/shared/components/ui/text-field';
import { VALIDATION_TEXT } from '@/shared/constants/validation.constants';
import { dayAt } from '@/shared/utils/format-date';
import { notify } from '@/shared/utils/notify';
import { useUpdateLeadMutation } from '../../leads.api';
import { isStepDone } from './journey.utils';
import type { CheckOutValues, LeadDialogProps } from './lead-detail.types';
import { VISIT_TEXT } from './lead-flow.constants';

const VISIT_STEPS = [
  { key: 'had_test_drive', label: VISIT_TEXT.HAD_TEST_DRIVE },
  { key: 'got_numbers', label: VISIT_TEXT.GOT_NUMBERS },
] as const;

/** The customer left without buying: the journey keeps what happened and the lead is a be back. */
export function CheckOutDialog({ lead, onClose }: LeadDialogProps) {
  const [values, setValues] = useState<CheckOutValues>({
    // Of this visit only: ticking it marks the booked drive as done, an earlier drive stays done
    had_test_drive: false,
    got_numbers: isStepDone(lead, 'numbers'),
    call_back_at: dayAt(1, 10),
  });
  const [isChecked, setIsChecked] = useState(false);
  const [updateLead, { isLoading, error }] = useUpdateLeadMutation();

  return (
    <FormDialog
      title={VISIT_TEXT.CHECK_OUT_TITLE}
      submitLabel={VISIT_TEXT.CHECK_OUT}
      error={error}
      isBusy={isLoading}
      onSubmit={(event) => {
        event.preventDefault();
        setIsChecked(true);
        if (!values.call_back_at) return;
        void updateLead({
          id: lead.id,
          body: { showroom: { action: 'check_out', ...values } },
        }).then(({ data }) => {
          if (!data) return;
          notify.success(VISIT_TEXT.CHECKED_OUT);
          onClose();
        });
      }}
      onClose={onClose}
    >
      <p className="text-muted">{VISIT_TEXT.CHECK_OUT_HINT}</p>
      {VISIT_STEPS.map(({ key, label }) => (
        <label key={key} className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={values[key]}
            onChange={({ target }) => setValues({ ...values, [key]: target.checked })}
            className="accent-primary size-4"
          />
          {label}
        </label>
      ))}
      <TextField
        type="datetime-local"
        label={VISIT_TEXT.CALL_BACK_AT}
        value={values.call_back_at}
        error={isChecked && !values.call_back_at ? VALIDATION_TEXT.REQUIRED : undefined}
        onChange={({ target }) => setValues({ ...values, call_back_at: target.value })}
      />
    </FormDialog>
  );
}
