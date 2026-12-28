import type { NavItem, PanelConfig } from '../components/layout/layout.types';
import { isCurrentPath } from './is-current-path';

/** The menu item of a page; the longest matching path wins, so /team-chat is not "My team" (/team). */
export const currentNavItem = (pathname: string, panel: PanelConfig): NavItem | undefined =>
  [...panel.items, panel.footerItem]
    .filter(({ href }) => isCurrentPath(pathname, href))
    .sort((first, second) => second.href.length - first.href.length)[0];
