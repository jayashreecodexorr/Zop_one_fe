import { useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { notify } from '@/shared/utils/notify';
import { useUpdateVehicleInterestMutation } from '../vehicle-interest.api';
import {
  LEVEL_OPTIONS,
  STATUS_OPTIONS,
  VEHICLE_INTEREST_TEXT,
} from '../vehicle-interest.constants';
import type { EditInterestDialogProps, InterestForm } from './vehicle-interest-props.types';

/** Status, level and feedback of the customer's interest; not interested needs its reason. */
export function InterestDialog({ vehicle, status, onClose }: EditInterestDialogProps) {
  const [form, setForm] = useState<InterestForm>({
    status: status ?? vehicle.status,
    interest_level: vehicle.interest_level ?? '',
    feedback: vehicle.feedback ?? '',
    end_reason: vehicle.end_reason ?? '',
  });
  const [update, { isLoading, error }] = useUpdateVehicleInterestMutation();
  const change = (patch: Partial<InterestForm>) => setForm((current) => ({ ...current, ...patch }));
  const needsReason = form.status === 'not_interested';

  return (
    <FormDialog
      title={VEHICLE_INTEREST_TEXT.EDIT_TITLE}
      submitLabel={VEHICLE_INTEREST_TEXT.SAVE}
      error={error}
      isDisabled={isLoading || (needsReason && !form.end_reason.trim())}
      onSubmit={(event) => {
        event.preventDefault();
        const body = {
          status: form.status,
          interest_level: form.interest_level || null,
          feedback: form.feedback.trim() || null,
          end_reason: needsReason ? form.end_reason.trim() : null,
        };
        void update({ id: vehicle.id, body }).then(({ data }) => {
          if (!data) return;
          notify.success(VEHICLE_INTEREST_TEXT.SAVED);
          onClose();
        });
      }}
      onClose={onClose}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField
          label={VEHICLE_INTEREST_TEXT.STATUS}
          options={STATUS_OPTIONS}
          value={form.status}
          onChange={(next) => next && change({ status: next })}
        />
        <SelectField
          label={VEHICLE_INTEREST_TEXT.LEVEL}
          options={LEVEL_OPTIONS}
          value={form.interest_level}
          placeholder={VEHICLE_INTEREST_TEXT.NOT_ASSESSED}
          onChange={(next) => change({ interest_level: next })}
        />
      </div>
      {needsReason && (
        <TextField
          label={VEHICLE_INTEREST_TEXT.END_REASON}
          required
          value={form.end_reason}
          onChange={({ target }) => change({ end_reason: target.value })}
        />
      )}
      <label className="flex flex-col gap-1.5 text-xs font-medium">
        {VEHICLE_INTEREST_TEXT.FEEDBACK}
        <textarea
          value={form.feedback}
          onChange={({ target }) => change({ feedback: target.value })}
          className="border-line min-h-24 resize-y rounded-md border bg-white px-3 py-2 text-sm font-normal"
        />
      </label>
    </FormDialog>
  );
}
