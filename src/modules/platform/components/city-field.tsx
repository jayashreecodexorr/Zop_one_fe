import { Combobox } from '@/shared/components/ui/combobox';
import { useGetCitiesQuery } from '../platform.api';
import { PLATFORM_TEXT } from '../platform.constants';
import type { CityFieldProps } from '../platform.types';

/** Cities shared by all dealerships; a name that is not in the list is added by the backend. */
export function CityField(props: CityFieldProps) {
  const { data: cities = [] } = useGetCitiesQuery();

  return (
    <Combobox
      label={PLATFORM_TEXT.CITY}
      options={cities.map(({ name }) => name)}
      isRequired
      {...props}
    />
  );
}
