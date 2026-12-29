import dynamic from 'next/dynamic';
import { panelOf } from '@/modules/auth';
import { AccountSwitcher } from '@/modules/workspace';
import type { SidebarSwitcherProps } from './layout.types';

/** Only super admins load it. */
const DealershipSwitcher = dynamic(() =>
  import('@/modules/admin/tenants').then((file) => file.DealershipSwitcher),
);

/**
 * Top of the sidebar: the dealership and its location, with the owner's linked accounts. A super
 * admin who views a dealership can open another one here; the Admin Panel has no dropdown.
 */
export function SidebarSwitcher({ user }: SidebarSwitcherProps) {
  if (!user.tenant) return null;
  if (user.is_read_only) return <DealershipSwitcher tenant={user.tenant} />;
  return panelOf(user) === 'admin' ? null : <AccountSwitcher user={user} />;
}
