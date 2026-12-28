import { ChevronDown, KeyRound, LogOut, UserRound } from 'lucide-react';
import Link from 'next/link';
import type { MouseEvent } from 'react';
import { useLogoutMutation } from '@/modules/auth';
import { useIsLinkedAccount } from '@/modules/workspace';
import { ROUTES } from '../../constants/routes.constants';
import { LAYOUT_TEXT } from '../../constants/text.constants';
import { useCloseOutside } from '../../hooks/use-close-outside';
import { notify } from '../../utils/notify';
import { Avatar } from '../ui/avatar';
import type { UserMenuProps } from './layout.types';

const ITEM = 'flex w-full items-center gap-2 rounded-lg px-3 py-2 hover:bg-slate-50';

const closeMenu = ({ currentTarget }: MouseEvent<HTMLElement>) =>
  currentTarget.closest('details')?.removeAttribute('open');

/** Profile menu; switching dealership, location or demo account lives in the sidebar switcher. */
export function UserMenu({ user }: UserMenuProps) {
  const [logout, { isLoading }] = useLogoutMutation();
  const menuRef = useCloseOutside();
  // The backend refuses a password change in a linked account: switch back first
  const isLinked = useIsLinkedAccount(user.id);

  const handleLogout = async () => {
    const { error } = await logout();
    if (error) notify.error(error.message);
    // A full page load also clears the token and all data in memory
    else window.location.assign(ROUTES.LOGIN);
  };

  return (
    <details ref={menuRef} className="relative ml-1">
      <summary
        aria-label={LAYOUT_TEXT.ACCOUNT}
        className="flex list-none items-center gap-2 rounded-full py-1 pr-2 pl-1 hover:bg-slate-50"
      >
        <Avatar name={user.name} isSolid />
        <span className="hidden min-w-0 text-left leading-tight md:block">
          <span className="block max-w-36 truncate text-sm font-semibold">{user.name}</span>
          <span className="text-muted block max-w-36 truncate text-xs">{user.role_name}</span>
        </span>
        <ChevronDown size={16} className="text-muted hidden md:block" />
      </summary>
      <div className="border-line absolute right-0 z-20 mt-1 w-72 rounded-xl border bg-white p-1 shadow-lg">
        <p className="border-line mb-1 border-b px-3 py-2">
          <span className="block truncate font-semibold">{user.name}</span>
          <span className="text-muted block truncate text-xs">{user.email}</span>
        </p>
        <Link href={ROUTES.PROFILE} className={ITEM} onClick={closeMenu}>
          <UserRound size={18} />
          {LAYOUT_TEXT.MY_PROFILE}
        </Link>
        {!user.is_read_only && !isLinked && (
          <Link href={ROUTES.PROFILE_PASSWORD} className={ITEM} onClick={closeMenu}>
            <KeyRound size={18} />
            {LAYOUT_TEXT.CHANGE_PASSWORD}
          </Link>
        )}
        <button
          type="button"
          disabled={isLoading}
          onClick={() => void handleLogout()}
          className={`${ITEM} text-danger`}
        >
          <LogOut size={18} />
          {LAYOUT_TEXT.LOG_OUT}
        </button>
      </div>
    </details>
  );
}
