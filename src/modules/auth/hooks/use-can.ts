import { hasPermission, useGetMeQuery } from '../auth.api';
import type { PermissionNeed } from '../auth.types';

/** True when the logged-in user has the permission; false while the user is loading. */
export const useCan = (required?: PermissionNeed): boolean => {
  const { data: me } = useGetMeQuery();
  return me ? hasPermission(me, required) : false;
};
