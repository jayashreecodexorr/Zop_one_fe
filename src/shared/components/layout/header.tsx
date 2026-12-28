import { Menu } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { BREADCRUMB_SLOT_ID, HEADER_ACTION_SLOT_ID } from '../../constants/layout.constants';
import { PANELS } from '../../constants/navigation.constants';
import { LAYOUT_TEXT } from '../../constants/text.constants';
import { currentNavItem } from '../../utils/current-nav-item';
import { IconButton } from '../ui/icon-button';
import { CrmTools } from './crm-tools';
import type { HeaderProps } from './layout.types';
import { UserMenu } from './user-menu';

/**
 * Title on the left, search in the middle, tools and the user on the right. Pages below a menu
 * item, such as a lead, show their `Breadcrumb` in place of the title.
 */
export function Header({ panel, user, onOpenMenu }: HeaderProps) {
  const pathname = usePathname();
  const current = currentNavItem(pathname, PANELS[panel]);

  return (
    <header className="h-header border-line sticky top-0 z-20 flex shrink-0 items-center gap-3 border-b bg-white px-3.5">
      <IconButton
        icon={Menu}
        label={LAYOUT_TEXT.OPEN_MENU}
        onClick={onOpenMenu}
        className="-ml-2 lg:hidden"
      />
      {/* A page below the item, such as a lead, puts its Breadcrumb here and the title hides */}
      <div id={BREADCRUMB_SLOT_ID} className="min-w-0 flex-1 [&:has(nav)>h1]:hidden">
        {current && <h1 className="text-title truncate font-bold">{current.label}</h1>}
      </div>
      {panel === 'crm' && <CrmTools />}
      <div id={HEADER_ACTION_SLOT_ID} className="contents" />
      <UserMenu user={user} />
    </header>
  );
}
