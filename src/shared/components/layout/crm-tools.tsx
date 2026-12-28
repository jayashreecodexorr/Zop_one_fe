import { Phone } from 'lucide-react';
import { Suspense } from 'react';
import { HeaderSearch } from '@/modules/search';
import { NotificationBell } from '@/modules/team-chat';
import { useAppRouter } from '@/shared/hooks/use-app-router';
import { ROUTES } from '../../constants/routes.constants';
import { LAYOUT_TEXT } from '../../constants/text.constants';
import { IconButton } from '../ui/icon-button';

/** The search in the middle of the header and the tools on the right. */
export function CrmTools() {
  const router = useAppRouter();

  return (
    <>
      {/* Reads the URL, so it waits for it while a page is built ahead of time */}
      <Suspense fallback={<div className="w-full max-w-xl" />}>
        <HeaderSearch />
      </Suspense>
      <div className="flex flex-1 items-center justify-end gap-0.5">
        <IconButton
          icon={Phone}
          label={LAYOUT_TEXT.CALL}
          onClick={() => router.push(ROUTES.CALLS)}
          className="max-sm:hidden"
        />
        <NotificationBell />
      </div>
    </>
  );
}
