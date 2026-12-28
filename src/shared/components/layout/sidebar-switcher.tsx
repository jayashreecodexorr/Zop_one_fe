import { panelOf } from '@/modules/auth';
import { AccountSwitcher } from '@/modules/workspace';
import type { SidebarSwitcherProps } from './layout.types';

/**
 * Top of the sidebar: the dealership and its location, with the owner's linked accounts. A super
 * admin has no dropdown here, on the platform or while viewing a dealership.
 */
export function SidebarSwitcher({ user }: SidebarSwitcherProps) {
  const isSuperAdmin = panelOf(user) === 'master' || user.is_read_only;
  if (isSuperAdmin || !user.tenant) return null;
  return <AccountSwitcher user={user} />;
}
