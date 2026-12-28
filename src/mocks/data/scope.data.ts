import { hasPermission, type Permission } from '@/modules/auth';
import type { MockLead } from '../mocks.types';
import { LEADS } from './leads.data';
import { locationsOf, withActiveTenant } from './locations.data';
import { crmUserOf } from './users.data';

/** The location chosen in the sidebar, sent as ?locationId; none means all the user's locations. */
const chosenOf = (request: Request): string | null =>
  new URL(request.url).searchParams.get('store_id');

/** The leads of the request: the chosen location, or all the user's locations, as the backend filters. */
export const leadsInView = (request: Request): MockLead[] => {
  const allowed = locationsOf(crmUserOf(request)).map(({ id }) => id);
  const chosen = chosenOf(request);
  const ids = chosen && allowed.includes(chosen) ? [chosen] : allowed;
  return LEADS.filter(({ store_id: locationId }) => ids.includes(locationId));
};

/** Where a new lead of the request is saved: the chosen location, else the user's first one. */
export const locationIdOf = (request: Request): string => {
  const allowed = locationsOf(crmUserOf(request)).map(({ id }) => id);
  const chosen = chosenOf(request);
  return (chosen && allowed.includes(chosen) ? chosen : allowed[0]) ?? '';
};

/** The locations of the request: the chosen one, or all the user's locations. */
export const locationIdsInView = (request: Request): string[] => {
  const allowed = locationsOf(crmUserOf(request)).map(({ id }) => id);
  const chosen = chosenOf(request);
  return chosen && allowed.includes(chosen) ? [chosen] : allowed;
};

/** Whether the user of the request has the permission in the dealership they work in. */
export const can = (request: Request, permission: Permission): boolean =>
  hasPermission(withActiveTenant(crmUserOf(request)), permission);
