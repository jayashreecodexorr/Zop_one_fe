'use client';

import { DEFAULT_PAGE_SIZE } from '@/shared/constants/pagination.constants';
import { Activity } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { EmptyState, ErrorState } from '@/shared/components/ui/empty-state';
import { Pagination } from '@/shared/components/ui/pagination';
import { SearchInput } from '@/shared/components/ui/search-input';
import { FilterSelect } from '@/shared/components/ui/select';
import { TableSkeleton } from '@/shared/components/ui/skeletons';
import { useDebounce } from '@/shared/hooks/use-debounce';
import { useGetApiKeysQuery, useGetApiRequestsQuery } from '../partner-api.api';
import { PARTNER_DOCS } from '../partner-api-docs.constants';
import { OUTCOME_OPTIONS, PARTNER_TEXT, requestHeadersOf } from '../partner-api.constants';
import type { ActivityFilters, ApiRequestLog } from '../partner-api.types';
import { maskedKey } from '../partner-api.utils';
import { DateRange } from './date-range';
import { MethodBadge } from './request-badges';
import { RequestsTable } from './requests-table';

const PartnerRequestDrawer = dynamic(() =>
  import('./request-drawer').then((file) => file.PartnerRequestDrawer),
);

const NO_FILTERS: ActivityFilters = {
  status: undefined,
  path: undefined,
  key_id: undefined,
  from: '',
  to: '',
};

const ENDPOINT_OPTIONS = PARTNER_DOCS.map(({ method, path }) => ({
  value: path,
  label: `${method} ${path}`,
}));

const TARGET = {
  label: PARTNER_TEXT.ENDPOINT,
  render: (request: ApiRequestLog) => (
    <>
      <MethodBadge method={request.method} />
      <code className="font-mono">{request.path}</code>
    </>
  ),
};

/** Every request of the partner API, newest first, with filters and pages. */
export function ActivityLog() {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const typed = useDebounce(search.trim());
  const { data: keys = [] } = useGetApiKeysQuery();
  const { data, currentData, error, isFetching, refetch } = useGetApiRequestsQuery({
    page,
    limit: DEFAULT_PAGE_SIZE,
    status: filters.status,
    path: filters.path,
    key_id: filters.key_id,
    from: filters.from || undefined,
    to: filters.to || undefined,
    search: typed || undefined,
  });

  const filter = (patch: Partial<ActivityFilters>) => {
    setFilters((current) => ({ ...current, ...patch }));
    setPage(1);
  };

  const content = () => {
    if (error) return <ErrorState message={error.message} onRetry={() => void refetch()} />;
    if (!currentData) return <TableSkeleton headers={requestHeadersOf(TARGET.label)} isFlush />;
    if (currentData.items.length === 0)
      return <EmptyState icon={Activity} title={PARTNER_TEXT.NO_MATCH} />;
    return <RequestsTable rows={currentData.items} target={TARGET} Drawer={PartnerRequestDrawer} />;
  };

  return (
    <section className="border-line rounded-card shadow-card flex flex-col overflow-hidden border bg-white">
      <div className="flex flex-wrap items-center gap-2 p-3">
        <SearchInput
          label={PARTNER_TEXT.SEARCH}
          placeholder={PARTNER_TEXT.SEARCH}
          value={search}
          onChange={({ target }) => {
            setSearch(target.value);
            setPage(1);
          }}
          className="h-8.5 w-full bg-white sm:w-64"
        />
        <FilterSelect
          label={PARTNER_TEXT.STATUS}
          options={OUTCOME_OPTIONS}
          value={filters.status}
          onChange={(status) => filter({ status })}
        />
        <FilterSelect
          label={PARTNER_TEXT.ENDPOINT}
          options={ENDPOINT_OPTIONS}
          value={filters.path}
          onChange={(path) => filter({ path })}
        />
        <FilterSelect
          label={PARTNER_TEXT.KEY}
          options={keys.map((apiKey) => ({
            value: apiKey.id,
            label: `${apiKey.name} (${maskedKey(apiKey)})`,
          }))}
          value={filters.key_id}
          onChange={(keyId) => filter({ key_id: keyId })}
        />
        <DateRange from={filters.from} to={filters.to} onChange={filter} />
      </div>
      <div className="border-line border-t">{content()}</div>
      {data && data.total > 0 && (
        <div className="border-line border-t px-3 py-2">
          <Pagination
            list={data}
            unit={PARTNER_TEXT.REQUESTS}
            isFetching={isFetching}
            onPageChange={setPage}
          />
        </div>
      )}
    </section>
  );
}
