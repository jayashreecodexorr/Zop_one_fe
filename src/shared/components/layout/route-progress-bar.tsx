'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useSyncExternalStore } from 'react';
import { cn } from '../../utils/cn';
import { isOtherPage, routeProgress } from '../../utils/route-progress';

/** Never spins for ever, for example when a page fails to load. */
const MAX_LOADING_MS = 15_000;

/** A thin line above the header while the next page loads. */
export function RouteProgressBar() {
  const isLoading = useSyncExternalStore(
    routeProgress.subscribe,
    routeProgress.isLoading,
    () => false,
  );
  const pathname = usePathname();
  const search = useSearchParams().toString();

  // The new page shows: the line fills up and fades out
  useEffect(() => routeProgress.done(), [pathname, search]);

  useEffect(() => {
    // Capture runs before Next.js Link, which cancels the click to load the page itself
    const startOnLink = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!(link instanceof HTMLAnchorElement) || link.target === '_blank' || link.download) return;
      if (isOtherPage(link.href)) routeProgress.start();
    };
    document.addEventListener('click', startOnLink, true);
    return () => document.removeEventListener('click', startOnLink, true);
  }, []);

  useEffect(() => {
    if (!isLoading) return;
    const timer = setTimeout(routeProgress.done, MAX_LOADING_MS);
    return () => clearTimeout(timer);
  }, [isLoading]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-0.5">
      <div
        className={cn(
          'bg-primary h-full',
          isLoading
            ? 'animate-route-progress'
            : 'w-full opacity-0 transition-opacity delay-150 duration-300',
        )}
      />
    </div>
  );
}
