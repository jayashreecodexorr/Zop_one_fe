import { useState } from 'react';
import { useLeadOptions } from '@/modules/leads';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { TextAreaField } from '@/shared/components/ui/text-area-field';
import { TextField } from '@/shared/components/ui/text-field';
import { numberOf, textOf } from '@/shared/utils/display-value';
import { notify } from '@/shared/utils/notify';
import { useUpdateAppraisalMutation } from '../appraisals.api';
import { APPRAISAL_TEXT as TEXT } from '../appraisals.constants';
import type { AppraisalEditProps, ConditionForm } from './appraisal-props.types';

/** Parts with a condition of the list. */
const PARTS = [
  ['mechanical_condition', TEXT.MECHANICAL],
  ['interior_condition', TEXT.INTERIOR],
  ['exterior_condition', TEXT.EXTERIOR],
] as const;

/** Parts described in words. */
const WORDS = [
  ['brake_condition', TEXT.BRAKES],
  ['warning_lights', TEXT.WARNING_LIGHTS],
  ['painted_repaired', TEXT.PAINTED],
  ['recon_items', TEXT.RECON_ITEMS],
] as const;

/** What the appraiser saw when they inspected the vehicle. */
export function ConditionDialog({ appraisal, onClose }: AppraisalEditProps) {
  const [form, setForm] = useState<ConditionForm>(() => ({
    mechanical_condition: appraisal.mechanical_condition,
    interior_condition: appraisal.interior_condition,
    exterior_condition: appraisal.exterior_condition,
    accident_history: appraisal.accident_history,
    tire_condition: appraisal.tire_condition,
    brake_condition: appraisal.brake_condition,
    warning_lights: appraisal.warning_lights,
    painted_repaired: appraisal.painted_repaired,
    recon_items: appraisal.recon_items,
    recon_estimate: textOf(appraisal.recon_estimate),
  }));
  const [update, { isLoading, error }] = useUpdateAppraisalMutation();
  const { optionsOf } = useLeadOptions();
  const change = (patch: Partial<ConditionForm>) =>
    setForm((current) => ({ ...current, ...patch }));
  const conditions = optionsOf('vehicle_condition');
  // The tires may be saved as a condition; its name shows, and typing replaces it
  const tires = conditions.find(({ value }) => value === form.tire_condition)?.label;

  const save = async () => {
    const { data } = await update({
      id: appraisal.id,
      body: {
        ...form,
        tire_condition: form.tire_condition?.trim() || null,
        brake_condition: form.brake_condition?.trim() || null,
        warning_lights: form.warning_lights?.trim() || null,
        painted_repaired: form.painted_repaired?.trim() || null,
        recon_items: form.recon_items?.trim() || null,
        recon_estimate: numberOf(form.recon_estimate),
      },
    });
    if (!data) return;
    notify.success(TEXT.SAVED);
    onClose();
  };

  return (
    <FormDialog
      title={TEXT.CONDITION_TITLE}
      submitLabel={TEXT.SAVE}
      error={error}
      isBusy={isLoading}
      size="lg"
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
      onClose={onClose}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {PARTS.map(([key, label]) => (
          <SelectField
            key={key}
            label={label}
            placeholder={TEXT.NOT_GIVEN}
            options={conditions}
            value={form[key] ?? ''}
            onChange={(condition) => change({ [key]: condition || null })}
          />
        ))}
        <SelectField
          label={TEXT.ACCIDENTS}
          placeholder={TEXT.NOT_GIVEN}
          options={optionsOf('accident_history')}
          value={form.accident_history ?? ''}
          onChange={(history) => change({ accident_history: history || null })}
        />
        <TextField
          label={TEXT.TIRES}
          value={tires ?? form.tire_condition ?? ''}
          onChange={({ target }) => change({ tire_condition: target.value })}
        />
        <TextField
          label={TEXT.RECON_AMOUNT}
          inputMode="decimal"
          value={form.recon_estimate}
          onChange={({ target }) => change({ recon_estimate: target.value })}
        />
        {WORDS.map(([key, label]) => (
          <TextAreaField
            key={key}
            label={label}
            value={form[key] ?? ''}
            onChange={({ target }) => change({ [key]: target.value })}
          />
        ))}
      </div>
    </FormDialog>
  );
}
