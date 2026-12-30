import { useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import {
  APPLICANT_FORM_TEXT as TEXT,
  APPLICANT_LIMITS,
  HOME_OPTIONS,
  PROVINCE_OPTIONS,
} from '../applicant-form.constants';
import { addressErrors } from '../applicant-rows.utils';
import { CREDIT_TEXT } from '../credit.constants';
import type { AddressForm, RowDialogProps } from './applicant-form.types';
import { DurationFields } from './duration-fields';
import { SelectError } from './form-section';

/** Adds or changes one home of the applicant. */
export function AddressDialog({
  row,
  isNew,
  isLoading,
  error,
  onSave,
  onClose,
}: RowDialogProps<AddressForm>) {
  const [form, setForm] = useState(row);
  const [isChecked, setIsChecked] = useState(false);
  const errors = isChecked ? addressErrors(form) : {};
  const change = (patch: Partial<AddressForm>) => setForm((current) => ({ ...current, ...patch }));

  return (
    <FormDialog
      title={isNew ? TEXT.ADD_ADDRESS : TEXT.EDIT_ADDRESS}
      submitLabel={CREDIT_TEXT.SAVE}
      error={error}
      isDisabled={isLoading}
      size="lg"
      onSubmit={(event) => {
        event.preventDefault();
        setIsChecked(true);
        if (Object.keys(addressErrors(form)).length === 0) onSave(form);
      }}
      onClose={onClose}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField
          label={TEXT.ADDRESS_TYPE}
          options={HOME_OPTIONS}
          value={form.address_type}
          onChange={(type) => type && change({ address_type: type })}
          isRequired
        />
        <DurationFields value={form} errors={errors} onChange={change} isRequired />
        <TextField
          label={TEXT.STREET}
          value={form.street_address}
          onChange={({ target }) => change({ street_address: target.value })}
          error={errors.street_address}
          isRequired
        />
        <TextField
          label={TEXT.UNIT}
          value={form.unit_number}
          onChange={({ target }) => change({ unit_number: target.value })}
        />
        <TextField
          label={TEXT.CITY}
          value={form.city}
          onChange={({ target }) => change({ city: target.value })}
          error={errors.city}
          isRequired
        />
        <div className="grid grid-cols-2 gap-3">
          <SelectError message={errors.province}>
            <SelectField
              label={TEXT.PROVINCE}
              options={PROVINCE_OPTIONS}
              value={form.province}
              onChange={(province) => change({ province })}
              placeholder={TEXT.PROVINCE}
              isRequired
            />
          </SelectError>
          <TextField
            label={TEXT.POSTAL_CODE}
            maxLength={APPLICANT_LIMITS.POSTAL_CODE}
            value={form.postal_code}
            onChange={({ target }) => change({ postal_code: target.value })}
            error={errors.postal_code}
            isRequired
          />
        </div>
      </div>
    </FormDialog>
  );
}
