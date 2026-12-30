import { useState } from 'react';
import { useGetLeadInquiriesQuery, useLeadOptions } from '@/modules/leads';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { formatDateTime } from '@/shared/utils/format-date';
import { notify } from '@/shared/utils/notify';
import { useUpdateVehicleInterestMutation } from '../vehicle-interest.api';
import { VEHICLE_INTEREST_TEXT } from '../vehicle-interest.constants';
import type { EditInterestDialogProps, InterestForm } from './vehicle-interest-props.types';

/** Status, level and feedback of the customer's interest; not interested needs its reason. */
export function InterestDialog({ vehicle, status, onClose }: EditInterestDialogProps) {
  const [form, setForm] = useState<InterestForm>({
    status: status ?? vehicle.status,
    interest_level: vehicle.interest_level ?? '',
    feedback: vehicle.feedback ?? '',
    end_reason: vehicle.end_reason ?? '',
    inquiry_id: vehicle.inquiry_id ?? '',
  });
  const { data: inquiries = [] } = useGetLeadInquiriesQuery(vehicle.lead_id);
  const [update, { isLoading, error }] = useUpdateVehicleInterestMutation();
  const { labelOf, optionsOf } = useLeadOptions();
  const change = (patch: Partial<InterestForm>) => setForm((current) => ({ ...current, ...patch }));
  const needsReason = form.status === 'not_interested';

  return (
    <FormDialog
      title={VEHICLE_INTEREST_TEXT.EDIT_TITLE}
      submitLabel={VEHICLE_INTEREST_TEXT.SAVE}
      error={error}
      isBusy={isLoading}
      isDisabled={needsReason && !form.end_reason.trim()}
      onSubmit={(event) => {
        event.preventDefault();
        const body = {
          status: form.status,
          interest_level: form.interest_level || null,
          feedback: form.feedback.trim() || null,
          end_reason: needsReason ? form.end_reason.trim() : null,
          inquiry_id: form.inquiry_id || null,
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
          options={optionsOf('vehicle_status', form.status)}
          value={form.status}
          onChange={(next) => next && change({ status: next })}
        />
        <SelectField
          label={VEHICLE_INTEREST_TEXT.LEVEL}
          options={optionsOf('interest_level', form.interest_level)}
          value={form.interest_level}
          placeholder={VEHICLE_INTEREST_TEXT.NOT_ASSESSED}
          onChange={(next) => change({ interest_level: next })}
        />
      </div>
      {inquiries.length > 0 && (
        <SelectField
          label={VEHICLE_INTEREST_TEXT.INQUIRY}
          placeholder={VEHICLE_INTEREST_TEXT.NO_INQUIRY}
          options={inquiries.map(({ id, source_id: source, received_at: at }) => ({
            value: id,
            label: `${labelOf('lead_source', source)} · ${formatDateTime(at)}`,
          }))}
          value={form.inquiry_id}
          onChange={(id) => change({ inquiry_id: id })}
        />
      )}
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
