'use client';

import { Globe, Plus } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog';
import { EmptyState, ErrorState } from '@/shared/components/ui/empty-state';
import { Pagination } from '@/shared/components/ui/pagination';
import { SearchInput } from '@/shared/components/ui/search-input';
import { TableSkeleton } from '@/shared/components/ui/skeletons';
import { Table } from '@/shared/components/ui/table';
import { DEFAULT_PAGE_SIZE } from '@/shared/constants/pagination.constants';
import { useDebounce } from '@/shared/hooks/use-debounce';
import { cn } from '@/shared/utils/cn';
import { notify } from '@/shared/utils/notify';
import { agoOf, maskedKey } from '../../partner-api/partner-api.utils';
import {
  useGetSitesQuery,
  useRevokeSiteMutation,
  useSendTestLeadMutation,
} from '../website-forms.api';
import { SITE_HEADERS, SITE_STATUSES, WEBSITE_TEXT } from '../website-forms.constants';
import type { SiteRowProps, WebsiteSite, WebsitesTableProps } from '../website-forms.types';

const AddSiteDialog = dynamic(() => import('./add-site-dialog').then((file) => file.AddSiteDialog));

const CELL = 'px-1.5 py-2.5';

function SiteRow({ site, onRevoke, onViewLog }: SiteRowProps) {
  const { id, name, domain, leads_count: leadsCount, last_lead_at: lastLeadAt, status } = site;
  const isRevoked = status === 'revoked';
  const look = SITE_STATUSES[status];
  const [sendTest, { isLoading }] = useSendTestLeadMutation();

  const test = async () => {
    const { data } = await sendTest(id);
    if (data) notify.success(WEBSITE_TEXT.TEST_SENT);
  };

  return (
    <tr className={cn(isRevoked ? 'text-muted bg-slate-50/60' : 'hover:bg-slate-50')}>
      <td className={`${CELL} pl-3`}>
        <span className={cn('block font-semibold', !isRevoked && 'text-ink')}>{name}</span>
        <span className="text-muted text-caption">{domain}</span>
      </td>
      <td className={`${CELL} font-mono text-caption`}>{maskedKey(site)}</td>
      <td className={CELL}>{leadsCount}</td>
      <td className={CELL}>{lastLeadAt ? agoOf(lastLeadAt) : WEBSITE_TEXT.NONE}</td>
      <td className={CELL}>
        <Badge tone={look.tone}>{look.label}</Badge>
      </td>
      <td className={`${CELL} pr-3 text-right`}>
        <span className="inline-flex gap-1.5">
          <Button size="sm" variant="ghost" onClick={() => onViewLog(site)}>
            {WEBSITE_TEXT.VIEW_LOG}
          </Button>
          {!isRevoked && (
            <>
              <Button size="sm" variant="outline" disabled={isLoading} onClick={() => void test()}>
                {WEBSITE_TEXT.SEND_TEST}
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="text-danger"
                onClick={() => onRevoke(site)}
              >
                {WEBSITE_TEXT.REVOKE}
              </Button>
            </>
          )}
        </span>
      </td>
    </tr>
  );
}

/** Every website with its own key; search and pages, as a dealer group can have very many. */
export function WebsitesTable({ onCreated, onViewLog }: WebsitesTableProps) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const typed = useDebounce(search.trim());
  const { data, currentData, error, isFetching, refetch } = useGetSitesQuery({
    page,
    limit: DEFAULT_PAGE_SIZE,
    search: typed || undefined,
  });
  const [isAdding, setIsAdding] = useState(false);
  const [revoking, setRevoking] = useState<WebsiteSite>();
  const [revoke, revokeState] = useRevokeSiteMutation();

  const confirmRevoke = async () => {
    if (!revoking) return;
    const { data: done } = await revoke(revoking.id);
    if (!done) return;
    notify.success(WEBSITE_TEXT.REVOKED);
    setRevoking(undefined);
  };

  const content = () => {
    if (error) return <ErrorState message={error.message} onRetry={() => void refetch()} />;
    if (!data || !currentData) return <TableSkeleton headers={SITE_HEADERS} rows={4} />;
    if (currentData.items.length === 0)
      return typed ? (
        <p className="text-muted py-6 text-center text-xs">{WEBSITE_TEXT.NO_MATCH}</p>
      ) : (
        <EmptyState icon={Globe} title={WEBSITE_TEXT.EMPTY} hint={WEBSITE_TEXT.EMPTY_HINT} />
      );
    return (
      <>
        <Table headers={SITE_HEADERS} sort={undefined} onSort={() => undefined}>
          {currentData.items.map((site) => (
            <SiteRow key={site.id} site={site} onRevoke={setRevoking} onViewLog={onViewLog} />
          ))}
        </Table>
        <Pagination
          list={data}
          unit={WEBSITE_TEXT.UNIT}
          isFetching={isFetching}
          onPageChange={setPage}
        />
      </>
    );
  };

  return (
    <section className="border-line rounded-card shadow-card flex flex-col gap-3 border bg-white p-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-heading font-bold">
            {WEBSITE_TEXT.SITES}
            {data ? ` (${data.total})` : ''}
          </h2>
          <p className="text-muted text-xs">{WEBSITE_TEXT.SITES_HINT}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            label={WEBSITE_TEXT.SEARCH}
            placeholder={WEBSITE_TEXT.SEARCH}
            value={search}
            onChange={({ target }) => {
              setSearch(target.value);
              setPage(1);
            }}
            className="h-8.5 w-64 bg-white"
          />
          <Button onClick={() => setIsAdding(true)}>
            <Plus size={16} />
            {WEBSITE_TEXT.ADD}
          </Button>
        </div>
      </header>
      {content()}
      {isAdding && (
        <AddSiteDialog
          onClose={() => setIsAdding(false)}
          onCreated={(site) => {
            setIsAdding(false);
            notify.success(WEBSITE_TEXT.ADDED);
            onCreated(site);
          }}
        />
      )}
      {revoking && (
        <ConfirmDialog
          title={WEBSITE_TEXT.REVOKE_TITLE}
          confirmLabel={WEBSITE_TEXT.REVOKE}
          isDanger
          isLoading={revokeState.isLoading}
          error={revokeState.error?.message}
          onConfirm={() => void confirmRevoke()}
          onClose={() => setRevoking(undefined)}
        >
          <strong>{revoking.domain}</strong> ({maskedKey(revoking)}). {WEBSITE_TEXT.REVOKE_TEXT}
        </ConfirmDialog>
      )}
    </section>
  );
}
