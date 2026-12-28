import { baseApi } from '@/services/base-api';
import { notify } from '@/shared/utils/notify';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useGetWorkspaceQuery } from '../workspace.api';
import { WORKSPACE_TAGS, WORKSPACE_TEXT } from '../workspace.constants';
import { locationChanged } from '../workspace.slice';
import type { LocationFilter } from '../workspace.types';

/** The location of the work: the sidebar switcher and the Location filters of the pages share it. */
export const useLocationFilter = (): LocationFilter => {
  const dispatch = useAppDispatch();
  const { data } = useGetWorkspaceQuery();
  const locationId = useAppSelector(({ workspace }) => workspace.location_id);
  const locations = data?.locations ?? [];
  // With one location there is nothing to choose and no "All locations"
  const only = locations.length === 1 ? locations[0] : undefined;
  const location = only ?? locations.find(({ id }) => id === locationId);

  const change = (id: string | null) => {
    if (id === (location?.id ?? null)) return;
    dispatch(locationChanged(id));
    // The lists of the new location are loaded again
    dispatch(baseApi.util.invalidateTags([...WORKSPACE_TAGS]));
    const name = locations.find((item) => item.id === id)?.name ?? WORKSPACE_TEXT.ALL_LOCATIONS;
    notify.success(`${WORKSPACE_TEXT.SWITCHED} ${name}`);
  };

  return { locations, location, change };
};
