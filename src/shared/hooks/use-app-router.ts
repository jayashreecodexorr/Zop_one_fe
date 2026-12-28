import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { isOtherPage, routeProgress } from '../utils/route-progress';

/** The Next.js router whose `push` also starts the loading line at the top. */
export function useAppRouter() {
  const router = useRouter();
  return useMemo(
    () => ({
      ...router,
      push: (href: string) => {
        if (isOtherPage(href)) routeProgress.start();
        router.push(href);
      },
    }),
    [router],
  );
}
