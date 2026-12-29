'use client';

import { DEFAULT_PAGE_SIZE } from '@/shared/constants/pagination.constants';
import { Plus } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { ErrorState } from '@/shared/components/ui/empty-state';
import { Page } from '@/shared/components/ui/page';
import { Pagination } from '@/shared/components/ui/pagination';
import { SearchInput } from '@/shared/components/ui/search-input';
import { TableSkeleton } from '@/shared/components/ui/skeletons';
import { useDebounce } from '@/shared/hooks/use-debounce';
import { notify } from '@/shared/utils/notify';
import {
  useGetPlatformUsersQuery,
  useResendPlatformInviteMutation,
  useSetPlatformUserStatusMutation,
} from '../platform-users.api';
import { PLATFORM_USER_COLUMNS, PLATFORM_USERS_TEXT } from '../platform-users.constants';
import type { PlatformUser, PlatformUserAction } from '../platform-users.types';
import { PlatformUserTable } from './platform-user-table';

const AddPlatformUserDialog = dynamic(() =>
  import('./add-platform-user-dialog').then((file) => file.AddPlatformUserDialog),
);
const PlatformUserStatusDialog = dynamic(() =>
  import('./platform-user-status-dialog').then((file) => file.PlatformUserStatusDialog),
);

/** Super admins of the platform: add one by invite, deactivate or activate. */
export function PlatformUsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [deactivating, setDeactivating] = useState<PlatformUser>();
  const debouncedSearch = useDebounce(search.trim());
  const [setStatus] = useSetPlatformUserStatusMutation();
  const [resendInvite] = useResendPlatformInviteMutation();
  const { data, currentData, error, isFetching, refetch } = useGetPlatformUsersQuery({
    page,
    limit: DEFAULT_PAGE_SIZE,
    search: debouncedSearch || undefined,
  });

  const handleAction = (user: PlatformUser, action: PlatformUserAction) => {
    if (action === 'Deactivate') {
      setDeactivating(user);
      return;
    }
    if (action === 'Resend invite') {
      void resendInvite(user.id).then(({ data: sent, error: failed }) => {
        if (failed) notify.error(failed.message);
        else if (sent.email_sent) notify.success(PLATFORM_USERS_TEXT.INVITE_SENT);
        else notify.warning(PLATFORM_USERS_TEXT.INVITE_NOT_SENT);
      });
      return;
    }
    void setStatus({ id: user.id, body: { status: 'ACTIVE' } }).then(({ error: failed }) =>
      failed ? notify.error(failed.message) : notify.success(PLATFORM_USERS_TEXT.ACTIVATED),
    );
  };

  const content = () => {
    if (error) return <ErrorState message={error.message} onRetry={() => void refetch()} />;
    if (!data || (!currentData && data.items.length === 0)) {
      return <TableSkeleton headers={PLATFORM_USER_COLUMNS} hasAvatar />;
    }
    return (
      <>
        {currentData ? (
          <PlatformUserTable users={currentData.items} onAction={handleAction} />
        ) : (
          <TableSkeleton headers={PLATFORM_USER_COLUMNS} rows={data.items.length} hasAvatar />
        )}
        <Pagination
          list={data}
          unit={PLATFORM_USERS_TEXT.UNIT}
          isFetching={isFetching}
          onPageChange={setPage}
        />
      </>
    );
  };

  return (
    <Page isFitted>
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
        <SearchInput
          label={PLATFORM_USERS_TEXT.SEARCH}
          placeholder={PLATFORM_USERS_TEXT.SEARCH_PLACEHOLDER}
          value={search}
          onChange={({ target }) => {
            setSearch(target.value);
            setPage(1);
          }}
          className="h-8.5 w-full bg-white sm:w-96"
        />
        <Button onClick={() => setIsAdding(true)}>
          <Plus size={18} />
          {PLATFORM_USERS_TEXT.ADD}
        </Button>
      </div>
      {content()}
      {isAdding && <AddPlatformUserDialog onClose={() => setIsAdding(false)} />}
      {deactivating && (
        <PlatformUserStatusDialog user={deactivating} onClose={() => setDeactivating(undefined)} />
      )}
    </Page>
  );
}
