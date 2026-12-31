import { useState } from 'react';
import { useAddOption, useLeadOptions, usePeople } from '@/modules/leads';
import { CheckboxList } from '@/shared/components/ui/checkbox-list';
import { FormDialog } from '@/shared/components/ui/form';
import { SearchSelectField } from '@/shared/components/ui/search-select';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { notify } from '@/shared/utils/notify';
import { useCreateAppraisalMutation, useUpdateAppraisalMutation } from '../appraisals.api';
import { APPRAISAL_TEXT } from '../appraisals.constants';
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
  ['seats', APPRAISAL_TEXT.SEATS, 'numeric'],
  ['exterior_colour', APPRAISAL_TEXT.EXTERIOR, 'text'],
  ['interior_colour', APPRAISAL_TEXT.INTERIOR, 'text'],
  ['expected_price', APPRAISAL_TEXT.EXPECTED, 'decimal'],
  ['recon_estimate', APPRAISAL_TEXT.RECON_AMOUNT, 'decimal'],
  ['market_low', APPRAISAL_TEXT.MARKET_LOW, 'decimal'],
  ['market_high', APPRAISAL_TEXT.MARKET_HIGH, 'decimal'],
  ['wholesale_value', APPRAISAL_TEXT.WHOLESALE_AMOUNT, 'decimal'],
  ['retail_potential', APPRAISAL_TEXT.RETAIL_AMOUNT, 'decimal'],
  ['approved_value', APPRAISAL_TEXT.APPROVED_AMOUNT, 'decimal'],
  ['carfax_report', APPRAISAL_TEXT.CARFAX_LINK, 'url'],
];

/** Creates an appraisal, or edits the vehicle and its valuation. */
export function AppraisalDialog({ leadId, appraisal, onClose }: AppraisalDialogProps) {
  const [form, setForm] = useState<AppraisalForm>(() => appraisalFormOf(appraisal));
  const [create, creating] = useCreateAppraisalMutation();
  const [update, updating] = useUpdateAppraisalMutation();
  const { optionsOf } = useLeadOptions();
  const { options: people } = usePeople(
    appraisal?.appraiser_id
      ? [{ id: appraisal.appraiser_id, name: appraisal.appraiser_name ?? '', title: '' }]
      : [],
  );
  const addSource = useAddOption('lead_source');
  const change = (patch: Partial<AppraisalForm>) =>
    setForm((current) => ({ ...current, ...patch }));

  return (
    <FormDialog
      title={appraisal ? APPRAISAL_TEXT.EDIT : APPRAISAL_TEXT.NEW}
      submitLabel={APPRAISAL_TEXT.SAVE}
      error={creating.error ?? updating.error}
      isBusy={creating.isLoading || updating.isLoading}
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
          options={optionsOf('appraisal_type', form.type_code)}
          value={form.type_code}
          onChange={(typeCode) => change({ type_code: typeCode })}
        />
        <SearchSelectField
          label={APPRAISAL_TEXT.SOURCE}
          placeholder={APPRAISAL_TEXT.NOT_GIVEN}
          options={optionsOf('lead_source', form.source_id)}
          value={form.source_id}
          onChange={(source) => change({ source_id: source })}
          onAdd={addSource}
        />
        <SearchSelectField
          label={APPRAISAL_TEXT.APPRAISER}
          placeholder={APPRAISAL_TEXT.APPRAISER_ME}
          options={people}
          value={form.appraiser_id}
          onChange={(id) => change({ appraiser_id: id })}
        />
        <SelectField
          label={APPRAISAL_TEXT.TRANSMISSION}
          placeholder={APPRAISAL_TEXT.NOT_GIVEN}
          options={optionsOf('transmission', form.transmission)}
          value={form.transmission}
          onChange={(transmission) => change({ transmission })}
        />
        <SelectField
          label={APPRAISAL_TEXT.DRIVETRAIN}
          placeholder={APPRAISAL_TEXT.NOT_GIVEN}
          options={optionsOf('drivetrain', form.drivetrain)}
          value={form.drivetrain}
          onChange={(drivetrain) => change({ drivetrain })}
        />
        <SelectField
          label={APPRAISAL_TEXT.FUEL}
          placeholder={APPRAISAL_TEXT.NOT_GIVEN}
          options={optionsOf('fuel_type', form.fuel_type)}
          value={form.fuel_type}
          onChange={(fuel) => change({ fuel_type: fuel })}
        />
        {FIELDS.map(([key, label, kind]) => (
          <TextField
            key={key}
            label={label}
            {...(kind === 'date' || kind === 'url' ? { type: kind } : { inputMode: kind })}
            value={form[key]}
            onChange={({ target }) => change({ [key]: target.value })}
          />
        ))}
      </div>
      <CheckboxList
        label={APPRAISAL_TEXT.FEATURES}
        options={optionsOf('vehicle_feature')}
        values={form.feature_ids}
        onChange={(features) => change({ feature_ids: features })}
      />
    </FormDialog>
  );
}
