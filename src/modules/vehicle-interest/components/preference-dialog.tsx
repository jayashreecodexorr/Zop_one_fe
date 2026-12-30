import { useState } from 'react';
import { useAddOption, useLeadOptions } from '@/modules/leads';
import { FormDialog } from '@/shared/components/ui/form';
import { SearchSelectField } from '@/shared/components/ui/search-select';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { notify } from '@/shared/utils/notify';
import { useSaveVehiclePreferenceMutation } from '../vehicle-interest.api';
import { VEHICLE_INTEREST_TEXT as TEXT, YEAR_RANGE } from '../vehicle-interest.constants';
import type { PreferenceDialogProps } from './vehicle-interest-props.types';

/** Year, make, model and body style the customer looks for; one of them is enough. */
export function PreferenceDialog({ leadId, preference, onClose }: PreferenceDialogProps) {
  const [year, setYear] = useState(preference?.model_year?.toString() ?? '');
  const [make, setMake] = useState(preference?.make_id ?? '');
  const [model, setModel] = useState(preference?.model_id ?? '');
  const [bodyStyle, setBodyStyle] = useState(preference?.body_style ?? '');
  const { optionsOf } = useLeadOptions();
  const addMake = useAddOption('vehicle_make');
  const addModel = useAddOption('vehicle_model', make);
  const [save, { isLoading, error }] = useSaveVehiclePreferenceMutation();
  const isYearWrong =
    year !== '' && !(Number(year) >= YEAR_RANGE.MIN && Number(year) <= YEAR_RANGE.MAX);

  return (
    <FormDialog
      title={preference ? TEXT.PREFERRED_EDIT_TITLE : TEXT.PREFERRED_ADD_TITLE}
      submitLabel={TEXT.SAVE}
      error={error}
      isBusy={isLoading}
      isDisabled={isYearWrong || !(year || make || bodyStyle)}
      onSubmit={(event) => {
        event.preventDefault();
        const body = {
          model_year: year ? Number(year) : null,
          make_id: make || null,
          model_id: model || null,
          body_style: bodyStyle || null,
          ...(preference && { row_version: preference.row_version }),
        };
        void save({ lead_id: leadId, ...(preference && { id: preference.id }), body }).then(
          ({ data }) => {
            if (!data) return;
            notify.success(TEXT.PREFERRED_SAVED);
            onClose();
          },
        );
      }}
      onClose={onClose}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField
          label={TEXT.YEAR}
          inputMode="numeric"
          maxLength={4}
          value={year}
          error={isYearWrong && year.length === 4 ? TEXT.YEAR_WRONG : undefined}
          onChange={({ target }) => setYear(target.value)}
        />
        <SelectField
          label={TEXT.BODY}
          placeholder={TEXT.ANY}
          options={optionsOf('body_style', bodyStyle)}
          value={bodyStyle}
          onChange={setBodyStyle}
        />
        <SearchSelectField
          label={TEXT.MAKE}
          placeholder={TEXT.ANY}
          options={optionsOf('vehicle_make', make)}
          value={make}
          onChange={(next) => {
            setMake(next);
            if (next !== make) setModel('');
          }}
          onAdd={addMake}
        />
        {/* A model belongs to its make */}
        {make && (
          <SearchSelectField
            label={TEXT.MODEL}
            placeholder={TEXT.ANY}
            options={optionsOf('vehicle_model', model, make)}
            value={model}
            onChange={setModel}
            onAdd={addModel}
          />
        )}
      </div>
    </FormDialog>
  );
}
