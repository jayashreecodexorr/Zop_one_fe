'use client';

import { Activity, X } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { EmptyState, ErrorState } from '@/shared/components/ui/empty-state';
import { Pagination } from '@/shared/components/ui/pagination';
import { SearchInput } from '@/shared/components/ui/search-input';
import { FilterSelect } from '@/shared/components/ui/select';
import { TableSkeleton } from '@/shared/components/ui/skeletons';
import { DEFAULT_PAGE_SIZE } from '@/shared/constants/pagination.constants';
import { useDebounce } from '@/shared/hooks/use-debounce';
import { DateRange } from '../../partner-api/components/date-range';
import { RequestsTable } from '../../partner-api/components/requests-table';
import { OUTCOME_OPTIONS, requestHeadersOf } from '../../partner-api/partner-api.constants';
import type { DateRangeProps, RequestOutcome } from '../../partner-api/partner-api.types';
import { useGetFormRequestsQuery } from '../website-forms.api';
import { WEBSITE_TEXT } from '../website-forms.constants';
import type { FormRequestLog, FormsActivityLogProps } from '../website-forms.types';

const FormRequestDrawer = dynamic(() =>
  import('./form-request-drawer').then((file) => file.FormRequestDrawer),
);

const TARGET = {
  label: WEBSITE_TEXT.WEBSITE,
  render: ({ site_domain: siteDomain }: FormRequestLog) => (
    <span className="font-medium">{siteDomain}</span>
  ),
};

/** Every form the websites sent, newest first; failed ones show why. */
export function FormsActivityLog({ site, onClearSite }: FormsActivityLogProps) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<RequestOutcome>();
  const [range, setRange] = useState({ from: '', to: '' });
  const typed = useDebounce(search.trim());
  const { data, currentData, error, isFetching, refetch } = useGetFormRequestsQuery({
    page,
    limit: DEFAULT_PAGE_SIZE,
    site_id: site?.id,
    status,
    from: range.from || undefined,
    to: range.to || undefined,
    search: typed || undefined,
  });

  const changeRange: DateRangeProps['onChange'] = (patch) => {
    setRange((current) => ({ ...current, ...patch }));
    setPage(1);
  };

  const content = () => {
    if (error) return <ErrorState message={error.message} onRetry={() => void refetch()} />;
    if (!currentData) return <TableSkeleton headers={requestHeadersOf(TARGET.label)} isFlush />;
    if (currentData.items.length === 0)
      return (
        <EmptyState
          icon={Activity}
          title={WEBSITE_TEXT.NO_REQUESTS}
          hint={WEBSITE_TEXT.NO_REQUESTS_HINT}
        />
      );
    return <RequestsTable rows={currentData.items} target={TARGET} Drawer={FormRequestDrawer} />;
  };

  return (
    <section className="border-line rounded-card shadow-card flex flex-col overflow-hidden border bg-white">
      <div className="flex flex-wrap items-center gap-2 p-3">
        <SearchInput
          label={WEBSITE_TEXT.SEARCH_LOG}
          placeholder={WEBSITE_TEXT.SEARCH_LOG}
          value={search}
          onChange={({ target }) => {
            setSearch(target.value);
            setPage(1);
          }}
          className="h-8.5 w-full bg-white sm:w-72"
        />
        {site && (
          <span className="bg-tint text-primary flex h-9 items-center gap-1.5 rounded-md pr-1 pl-3 text-xs font-medium">
            {WEBSITE_TEXT.ONLY} {site.domain}
            <button
              type="button"
              aria-label={WEBSITE_TEXT.SHOW_ALL}
              title={WEBSITE_TEXT.SHOW_ALL}
              onClick={onClearSite}
              className="hover:bg-primary/10 rounded p-1"
            >
              <X size={14} />
            </button>
          </span>
        )}
        <FilterSelect
          label={WEBSITE_TEXT.STATUS}
          options={OUTCOME_OPTIONS}
          value={status}
          onChange={(next) => {
            setStatus(next);
            setPage(1);
          }}
        />
        <DateRange from={range.from} to={range.to} onChange={changeRange} />
      </div>
      <div className="border-line border-t">{content()}</div>
      {data && data.total > 0 && (
        <div className="border-line border-t px-3 py-2">
          <Pagination
            list={data}
            unit={WEBSITE_TEXT.REQUESTS}
            isFetching={isFetching}
            onPageChange={setPage}
          />
        </div>
      )}
    </section>
  );
}
