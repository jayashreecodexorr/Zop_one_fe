'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { hasPermission, homeOf } from '@/modules/auth';
import { PANELS } from '../../constants/navigation.constants';
import { LAYOUT_TEXT } from '../../constants/text.constants';
import { currentNavItem } from '../../utils/current-nav-item';
import { Logo } from '../ui/logo';
import type { SidebarProps } from './layout.types';
import { SidebarItem } from './sidebar-item';
import { SidebarSwitcher } from './sidebar-switcher';

/** Logo, dealership/location/account switcher and the menu items the user may open; Settings stays at the bottom. */
export function Sidebar({ panel, user, onNavigate }: SidebarProps) {
  const pathname = usePathname();
  const config = PANELS[panel];
  const current = currentNavItem(pathname, config);
  const items = config.items.filter(({ permission }) => hasPermission(user, permission));
  const { footerItem } = config;

  return (
    <div className="bg-sidebar border-line flex h-full border-r flex-col gap-2 overflow-y-auto px-2 pb-3">
      <Link
        href={homeOf(user)}
        onClick={onNavigate}
        className="h-header flex shrink-0 items-center px-2"
      >
        <Logo tone="dark" />
      </Link>
      <SidebarSwitcher user={user} />
      {config.label && (
        <p className="px-2 pt-1 text-muted text-[10px] font-semibold tracking-wider uppercase">
          {config.label}
        </p>
      )}
      <nav aria-label={LAYOUT_TEXT.NAVIGATION} className="flex flex-1 flex-col gap-0.5">
        {items.map((item) => (
          <SidebarItem key={item.href} item={item} current={current} onNavigate={onNavigate} />
        ))}
      </nav>
      {hasPermission(user, footerItem.permission) && (
        <SidebarItem item={footerItem} current={current} onNavigate={onNavigate} />
      )}
    </div>
  );
}
