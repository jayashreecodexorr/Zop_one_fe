import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { CurrentUser, PermissionNeed } from '@/modules/auth';
import type { PanelKey } from '../../types/common.types';

/** One link of the menu; there are no groups. */
export interface NavItem {
  /** Fixed name of the item. */
  key: string;
  label: string;
  href: string;
  icon: LucideIcon;
  /** A fixed count, or `leads` for the live number of leads. */
  badge?: number | 'leads';
  permission?: PermissionNeed;
}

export interface PanelConfig {
  home: string;
  /** Shown above the menu, for example "Super admin". */
  label?: string;
  items: readonly NavItem[];
  footerItem: NavItem;
}

export interface AppShellProps {
  /** Left out for pages of every user, such as My profile: the user's own panel is used. */
  panel?: PanelKey;
  children: ReactNode;
}

export interface UserMenuProps {
  user: CurrentUser;
}

export interface ReadOnlyBannerProps {
  tenantName: string;
}

/** The form the sidebar switcher opens. */
export interface SidebarSwitcherProps {
  user: CurrentUser;
}

export interface SwitcherMenuProps {
  /** Name of the button that opens the menu. */
  label: string;
  /** What the closed card shows. */
  current: ReactNode;
  /** Menu content; without it the card cannot be opened. */
  children?: ReactNode;
}

export interface SwitcherSectionProps {
  title: string;
  children: ReactNode;
}

export interface SidebarProps {
  panel: PanelKey;
  user: CurrentUser;
  /** Runs after a link is clicked; the mobile drawer closes itself with it. */
  onNavigate?: () => void;
  /** True after a click on the arrow: only the icons show. */
  isSmall?: boolean;
  /** Makes the sidebar small or wide; without it, as in the mobile drawer, there is no arrow. */
  onToggleSize?: () => void;
}

export interface NavBadgeProps {
  count: number;
  /** True on the open page. */
  isActive: boolean;
}

export type LeadsBadgeProps = Pick<NavBadgeProps, 'isActive'>;

export interface SidebarItemProps {
  item: NavItem;
  /** True when only the icon shows. */
  isSmall?: boolean;
  /** True on its own page and the pages below it. */
  isActive: boolean;
  onNavigate?: () => void;
}

export interface MobileDrawerProps extends SidebarProps {
  onClose: () => void;
}

export interface HeaderProps {
  panel: PanelKey;
  user: CurrentUser;
  onOpenMenu: () => void;
}

export interface BreadcrumbProps {
  parent: { label: string; href: string };
  /** Undefined while the page loads. */
  current: string | undefined;
}

export interface HeaderActionProps {
  children: ReactNode;
}
