import { Combobox } from '@/shared/components/ui/combobox';
import { useGetCitiesQuery } from '../tenants.api';
import { TENANTS_TEXT } from '../tenants.constants';
import type { CityFieldProps } from '../tenants.types';

/** Cities shared by all dealerships; a name that is not in the list is added by the backend. */
export function CityField(props: CityFieldProps) {
  const { data: cities = [] } = useGetCitiesQuery();

  return (
    <Combobox
      label={TENANTS_TEXT.CITY}
      options={cities.map(({ name }) => name)}
      isRequired
      {...props}
    />
  );
}
