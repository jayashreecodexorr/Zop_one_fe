'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { hasPermission, homeOf } from '@/modules/auth';
import { PANELS } from '../../constants/navigation.constants';
import { LAYOUT_TEXT } from '../../constants/text.constants';
import { currentNavItem } from '../../utils/current-nav-item';
import { IconButton } from '../ui/icon-button';
import { Logo } from '../ui/logo';
import type { SidebarProps } from './layout.types';
import { SidebarItem } from './sidebar-item';
import { cn } from '../../utils/cn';
import { SidebarSwitcher } from './sidebar-switcher';

/** Logo, dealership/location/account switcher and the menu items the user may open; Settings stays at the bottom. */
export function Sidebar({ panel, user, onNavigate, isSmall = false, onToggleSize }: SidebarProps) {
  const pathname = usePathname();
  const config = PANELS[panel];
  const current = currentNavItem(pathname, config);
  const items = config.items.filter(({ permission }) => hasPermission(user, permission));
  const { footerItem } = config;

  return (
    <div className="bg-sidebar flex h-full flex-col gap-3 overflow-y-auto px-2.5 pb-3">
      <div
        className={cn(
          'flex shrink-0 items-center',
          isSmall ? 'flex-col gap-2 pt-3.5' : 'h-header justify-between pl-2',
        )}
      >
        <Link href={homeOf(user)} onClick={onNavigate}>
          <Logo tone="dark" isMarkOnly={isSmall} />
        </Link>
        {onToggleSize && (
          <IconButton
            icon={isSmall ? ChevronRight : ChevronLeft}
            label={isSmall ? LAYOUT_TEXT.OPEN_SIDEBAR : LAYOUT_TEXT.CLOSE_SIDEBAR}
            onClick={onToggleSize}
          />
        )}
      </div>
      {!isSmall && <SidebarSwitcher user={user} />}
      {config.label && !isSmall && (
        <p className="px-2 pt-1 text-muted text-micro font-semibold tracking-wider uppercase">
          {config.label}
        </p>
      )}
      <nav aria-label={LAYOUT_TEXT.NAVIGATION} className="flex flex-1 flex-col gap-0.5">
        {items.map((item) => (
          <SidebarItem
            key={item.key}
            item={item}
            isActive={item.key === current?.key}
            isSmall={isSmall}
            onNavigate={onNavigate}
          />
        ))}
      </nav>
      {hasPermission(user, footerItem.permission) && (
        <SidebarItem
          item={footerItem}
          isActive={current === footerItem}
          isSmall={isSmall}
          onNavigate={onNavigate}
        />
      )}
    </div>
  );
}
