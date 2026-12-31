import { hasPermission, useGetMeQuery } from '@/modules/auth';
import { SETTINGS_GROUPS } from '../settings-home.constants';
import type { SettingsGroup } from '../settings-home.types';
import { openGroupsOf } from '../settings-home.utils';

/** The settings the logged-in user may open. */
export const useSettingsGroups = (): SettingsGroup[] => {
  const { data: me } = useGetMeQuery();
  return openGroupsOf(
    SETTINGS_GROUPS,
    ({ permission }) => me !== undefined && hasPermission(me, permission),
  );
};
