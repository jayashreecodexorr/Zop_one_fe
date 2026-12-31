import { useLeadOptions } from '@/modules/leads';
import { SearchSelectField } from '@/shared/components/ui/search-select';
import { SelectField } from '@/shared/components/ui/select';
import { TextField } from '@/shared/components/ui/text-field';
import { POSTAL_CODE_MAX } from '@/shared/constants/validation.constants';
import { APPLICANT_FORM_TEXT as TEXT, APPLICANT_LIMITS } from '../applicant-form.constants';
import { isCanada } from '../applicant-rows.utils';
import type { PlaceFieldsProps } from './applicant-form.types';
import { SelectError } from './form-section';

/** An address. Canada has a list of provinces and its own postal codes; elsewhere both are free text. */
export function PlaceFields({ value, errors, isRequired, onChange }: PlaceFieldsProps) {
  const { optionsOf } = useLeadOptions();
  const isInCanada = isCanada(value);

  return (
    <>
      <SearchSelectField
        label={TEXT.COUNTRY}
        options={optionsOf('country', value.country_code)}
        value={value.country_code}
        onChange={(country) =>
          country &&
          country !== value.country_code &&
          onChange({ country_code: country, province: '', postal_code: '' })
        }
      />
      <TextField
        label={TEXT.STREET}
        value={value.street_address}
        onChange={({ target }) => onChange({ street_address: target.value })}
        error={errors.street_address}
        isRequired={isRequired}
      />
      <TextField
        label={TEXT.UNIT}
        value={value.unit_number}
        onChange={({ target }) => onChange({ unit_number: target.value })}
      />
      <TextField
        label={TEXT.CITY}
        value={value.city}
        onChange={({ target }) => onChange({ city: target.value })}
        error={errors.city}
        isRequired={isRequired}
      />
      {isInCanada ? (
        <SelectError message={errors.province}>
          <SelectField
            label={TEXT.PROVINCE}
            options={optionsOf('province', value.province)}
            value={value.province}
            onChange={(province) => onChange({ province })}
            placeholder={TEXT.PROVINCE}
            isRequired={isRequired}
          />
        </SelectError>
      ) : (
        <TextField
          label={TEXT.REGION}
          value={value.province}
          onChange={({ target }) => onChange({ province: target.value })}
        />
      )}
      <TextField
        label={TEXT.POSTAL_CODE}
        maxLength={isInCanada ? APPLICANT_LIMITS.POSTAL_CODE : POSTAL_CODE_MAX}
        value={value.postal_code}
        onChange={({ target }) => onChange({ postal_code: target.value })}
        error={errors.postal_code}
        isRequired={isRequired && isInCanada}
      />
    </>
  );
}
