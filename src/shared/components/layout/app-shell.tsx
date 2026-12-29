'use client';

import dynamic from 'next/dynamic';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { hasPermission, homeOf, isUnauthorized, panelOf, useGetMeQuery } from '@/modules/auth';
import { PANELS } from '../../constants/navigation.constants';
import { ROUTES } from '../../constants/routes.constants';
import { currentNavItem } from '../../utils/current-nav-item';
import { ErrorState } from '../ui/empty-state';
import { cn } from '../../utils/cn';
import { AppShellSkeleton } from './app-shell-skeleton';
import { Header } from './header';
import type { AppShellProps } from './layout.types';
import { ReadOnlyBanner } from './read-only-banner';
import { Sidebar } from './sidebar';

/** Remembers in this browser that the user made the sidebar small. */
const SMALL_SIDEBAR_KEY = 'small-sidebar';

const MobileDrawer = dynamic(() => import('./mobile-drawer').then((file) => file.MobileDrawer));

/**
 * Sidebar and header of both panels. It opens a panel only for its own users, and a page only
 * when the user's permissions allow it; anything else goes to the user's home. The backend still
 * checks every request.
 */
export function AppShell({ panel: fixedPanel, children }: AppShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: me, error, refetch } = useGetMeQuery();
  const panel = fixedPanel ?? (me ? panelOf(me) : 'crm');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  // Read once; nothing of it is drawn before the user is loaded, so the server's page still fits
  const [isSmall, setIsSmall] = useState(
    () => typeof window !== 'undefined' && localStorage.getItem(SMALL_SIDEBAR_KEY) === 'true',
  );
  const toggleSize = () => {
    localStorage.setItem(SMALL_SIDEBAR_KEY, String(!isSmall));
    setIsSmall(!isSmall);
  };
  const needsLogin = isUnauthorized(error);
  const current = currentNavItem(pathname, PANELS[panel]);
  const isAllowed =
    me !== undefined && panelOf(me) === panel && hasPermission(me, current?.permission);

  useEffect(() => {
    if (needsLogin) router.replace(ROUTES.LOGIN);
    else if (me && !isAllowed) router.replace(homeOf(me));
  }, [needsLogin, me, isAllowed, router]);

  if (error && !needsLogin) {
    return <ErrorState message={error.message} onRetry={() => void refetch()} />;
  }
  if (!me && !error) return <AppShellSkeleton />;
  if (!me || !isAllowed) return null;

  return (
    <div className="flex min-h-dvh">
      <aside
        className={cn(
          'sticky top-0 h-dvh shrink-0 max-lg:hidden',
          isSmall ? 'w-sidebar-small' : 'w-sidebar',
        )}
      >
        <Sidebar panel={panel} user={me} isSmall={isSmall} onToggleSize={toggleSize} />
      </aside>
      {isDrawerOpen && (
        <MobileDrawer panel={panel} user={me} onClose={() => setIsDrawerOpen(false)} />
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        {me.is_read_only && me.tenant && <ReadOnlyBanner tenantName={me.tenant.name} />}
        <Header panel={panel} user={me} onOpenMenu={() => setIsDrawerOpen(true)} />
        <main className="flex min-w-0 flex-1 flex-col">{children}</main>
      </div>
    </div>
  );
}
