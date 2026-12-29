'use client';

import { UserRound } from 'lucide-react';
import { useState } from 'react';
import { Card } from '@/shared/components/ui/card';
import { EmptyState, ErrorState } from '@/shared/components/ui/empty-state';
import { Page } from '@/shared/components/ui/page';
import { Pagination } from '@/shared/components/ui/pagination';
import { Select } from '@/shared/components/ui/select';
import { TableSkeleton } from '@/shared/components/ui/skeletons';
import { Tabs } from '@/shared/components/ui/tabs';
import { DEFAULT_PAGE_SIZE } from '@/shared/constants/pagination.constants';
import { useGetCustomersQuery } from '../customers.api';
import {
  CUSTOMER_COLUMNS,
  CUSTOMER_FILTERS,
  CUSTOMER_SORTS,
  CUSTOMERS_TEXT,
} from '../customers.constants';
import type { CustomerFilter, CustomerSort } from '../customers.types';
import { CustomerTable } from './customer-table';

/** Every person once, with the number of their leads; the header search finds one person. */
export function CustomersPage() {
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<CustomerFilter>('all');
  const [sort, setSort] = useState<CustomerSort>('last_activity');
  const { data, currentData, error, isFetching, refetch } = useGetCustomersQuery({
    page,
    limit: DEFAULT_PAGE_SIZE,
    filter,
    sort,
  });
  const chips = CUSTOMER_FILTERS.map((item) => ({ ...item, count: data?.counts[item.value] }));

  const content = () => {
    if (error) return <ErrorState message={error.message} onRetry={() => void refetch()} />;
    if (!data || (!currentData && data.items.length === 0)) {
      return <TableSkeleton headers={CUSTOMER_COLUMNS} hasAvatar />;
    }
    if (data.items.length === 0) {
      return (
        <Card>
          <EmptyState
            icon={UserRound}
            title={CUSTOMERS_TEXT.EMPTY}
            hint={CUSTOMERS_TEXT.EMPTY_HINT}
          />
        </Card>
      );
    }
    return (
      <>
        {currentData ? (
          <CustomerTable customers={currentData.items} />
        ) : (
          <TableSkeleton headers={CUSTOMER_COLUMNS} rows={data.items.length} hasAvatar />
        )}
        <Pagination
          list={data}
          unit={CUSTOMERS_TEXT.UNIT}
          isFetching={isFetching}
          onPageChange={setPage}
        />
      </>
    );
  };

  return (
    <Page isFitted>
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
        <Tabs
          label={CUSTOMERS_TEXT.FILTERS}
          items={chips}
          value={filter}
          variant="chips"
          onChange={(value) => {
            setFilter(value);
            setPage(1);
          }}
        />
        <span className="flex items-center gap-1.5 text-xs font-medium">
          {CUSTOMERS_TEXT.SORT}
          <Select
            label={CUSTOMERS_TEXT.SORT}
            options={CUSTOMER_SORTS}
            value={sort}
            onChange={(value) => {
              setSort(value);
              setPage(1);
            }}
            className="border-line rounded-md border bg-white"
          />
        </span>
      </div>
      {content()}
    </Page>
  );
}
