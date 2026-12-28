import { useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { notify } from '@/shared/utils/notify';
import { useCreateAppraisalMutation, useUpdateAppraisalMutation } from '../appraisals.api';
import { APPRAISAL_TEXT, TYPE_OPTIONS } from '../appraisals.constants';
import { appraisalBodyOf, appraisalFormOf } from '../appraisals.utils';
import type {
  AppraisalDialogProps,
  AppraisalFieldSpec,
  AppraisalForm,
} from './appraisal-props.types';

const FIELDS: readonly AppraisalFieldSpec[] = [
  ['appraisal_date', APPRAISAL_TEXT.APPRAISAL_DATE, 'date'],
  ['vin', APPRAISAL_TEXT.VIN, 'text'],
  ['year', APPRAISAL_TEXT.YEAR, 'numeric'],
  ['make', APPRAISAL_TEXT.MAKE, 'text'],
  ['model', APPRAISAL_TEXT.MODEL, 'text'],
  ['trim', APPRAISAL_TEXT.TRIM, 'text'],
  ['odometer_km', APPRAISAL_TEXT.KM, 'numeric'],
  ['key_count', APPRAISAL_TEXT.KEYS, 'numeric'],
  ['exterior_colour', APPRAISAL_TEXT.EXTERIOR, 'text'],
  ['interior_colour', APPRAISAL_TEXT.INTERIOR, 'text'],
  ['expected_price', APPRAISAL_TEXT.EXPECTED, 'numeric'],
  ['recon_estimate', APPRAISAL_TEXT.RECON_AMOUNT, 'numeric'],
  ['market_low', APPRAISAL_TEXT.MARKET_LOW, 'numeric'],
  ['market_high', APPRAISAL_TEXT.MARKET_HIGH, 'numeric'],
  ['wholesale_value', APPRAISAL_TEXT.WHOLESALE_AMOUNT, 'numeric'],
  ['retail_potential', APPRAISAL_TEXT.RETAIL_AMOUNT, 'numeric'],
];

/** Creates an appraisal, or edits the vehicle and its valuation. */
export function AppraisalDialog({ leadId, appraisal, onClose }: AppraisalDialogProps) {
  const [form, setForm] = useState<AppraisalForm>(() => appraisalFormOf(appraisal));
  const [create, creating] = useCreateAppraisalMutation();
  const [update, updating] = useUpdateAppraisalMutation();
  const change = (patch: Partial<AppraisalForm>) =>
    setForm((current) => ({ ...current, ...patch }));

  return (
    <FormDialog
      title={appraisal ? APPRAISAL_TEXT.EDIT : APPRAISAL_TEXT.NEW}
      submitLabel={APPRAISAL_TEXT.SAVE}
      error={creating.error ?? updating.error}
      isDisabled={creating.isLoading || updating.isLoading}
      size="lg"
      onSubmit={(event) => {
        event.preventDefault();
        const body = appraisalBodyOf(form);
        if (appraisal) {
          void update({ id: appraisal.id, body }).then(({ data }) => {
            if (!data) return;
            notify.success(APPRAISAL_TEXT.SAVED);
            onClose();
          });
          return;
        }
        void create({ lead_id: leadId, body }).then(({ data }) => {
          if (!data) return;
          notify.success(APPRAISAL_TEXT.CREATED);
          onClose(data);
        });
      }}
      onClose={() => onClose()}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField
          label={APPRAISAL_TEXT.TYPE}
          options={TYPE_OPTIONS}
          value={form.type_code}
          onChange={(typeCode) => change({ type_code: typeCode })}
        />
        {FIELDS.map(([key, label, kind]) => (
          <TextField
            key={key}
            label={label}
            {...(kind === 'date' ? { type: 'date' } : { inputMode: kind })}
            value={form[key]}
            onChange={({ target }) => change({ [key]: target.value })}
          />
        ))}
      </div>
    </FormDialog>
  );
}
