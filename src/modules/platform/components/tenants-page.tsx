'use client';

import { DEFAULT_PAGE_SIZE } from '@/shared/constants/pagination.constants';
import { Building2, Plus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { EmptyState, ErrorState } from '@/shared/components/ui/empty-state';
import { Page } from '@/shared/components/ui/page';
import { Pagination } from '@/shared/components/ui/pagination';
import { SearchInput } from '@/shared/components/ui/search-input';
import { FilterSelect } from '@/shared/components/ui/select';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { useDebounce } from '@/shared/hooks/use-debounce';
import { useTenantAction } from '../hooks/use-tenant-action';
import { useGetTenantsQuery } from '../platform.api';
import { PLATFORM_TEXT, STATUS_OPTIONS } from '../platform.constants';
import type { TenantStatus } from '../platform.types';
import { TenantDialogs } from './tenant-dialogs';
import { TenantStats } from './tenant-stats';
import { TenantTable } from './tenant-table';

/** All dealerships of the platform, with search, a status filter and page numbers. */
export function TenantsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<TenantStatus>();
  const debouncedSearch = useDebounce(search.trim());
  const { dialog, run, add, close } = useTenantAction();
  const { data, error, isFetching, refetch } = useGetTenantsQuery({
    page,
    limit: DEFAULT_PAGE_SIZE,
    search: debouncedSearch || undefined,
    status,
  });

  const content = () => {
    if (error) return <ErrorState message={error.message} onRetry={() => void refetch()} />;
    if (!data) return <Skeleton className="min-h-96 flex-1" />;
    if (data.items.length === 0) {
      return (
        <Card>
          <EmptyState
            icon={Building2}
            title={PLATFORM_TEXT.EMPTY}
            hint={PLATFORM_TEXT.EMPTY_HINT}
          />
        </Card>
      );
    }
    return (
      <>
        <TenantTable tenants={data.items} onAction={run} />
        <Pagination
          list={data}
          unit={PLATFORM_TEXT.UNIT}
          isFetching={isFetching}
          onPageChange={setPage}
        />
      </>
    );
  };

  return (
    <Page isFitted>
      <TenantStats />
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <SearchInput
          label={PLATFORM_TEXT.SEARCH}
          placeholder={PLATFORM_TEXT.SEARCH_PLACEHOLDER}
          value={search}
          onChange={({ target }) => {
            setSearch(target.value);
            setPage(1);
          }}
          className="h-9 w-full bg-white sm:w-96"
        />
        <FilterSelect
          label={PLATFORM_TEXT.STATUS}
          options={STATUS_OPTIONS}
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        />
        <Button className="ml-auto" onClick={add}>
          <Plus size={18} />
          {PLATFORM_TEXT.ADD}
        </Button>
      </div>
      {content()}
      <TenantDialogs
        dialog={dialog}
        onClose={() => {
          // A new dealership is at the top of the first page
          if (dialog?.type === 'form' && !dialog.id) setPage(1);
          close();
        }}
      />
    </Page>
  );
}
