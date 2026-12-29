'use client';

import { ScrollText } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/shared/components/ui/badge';
import { EmptyState, ErrorState } from '@/shared/components/ui/empty-state';
import { Page } from '@/shared/components/ui/page';
import { SearchInput } from '@/shared/components/ui/search-input';
import { FilterSelect } from '@/shared/components/ui/select';
import { TableSkeleton } from '@/shared/components/ui/skeletons';
import { Table } from '@/shared/components/ui/table';
import { useDebounce } from '@/shared/hooks/use-debounce';
import { formatShort } from '@/shared/utils/format-date';
import { useGetAuditLogQuery } from '../audit-log.api';
import { ACTION_OPTIONS, AUDIT_ACTIONS, AUDIT_HEADERS, AUDIT_TEXT } from '../audit-log.constants';
import type { AuditAction } from '../audit-log.types';

const CELL = 'px-1.5 py-2';

export function AuditLogPage() {
  const [action, setAction] = useState<AuditAction>();
  const [tenant, setTenant] = useState<string>();
  const [search, setSearch] = useState('');
  const typed = useDebounce(search.trim());
  const {
    data: loaded,
    currentData: data,
    error,
    refetch,
  } = useGetAuditLogQuery({ action, tenant, search: typed || undefined });

  const content = () => {
    if (error) return <ErrorState message={error.message} onRetry={() => void refetch()} />;
    if (!data) return <TableSkeleton headers={AUDIT_HEADERS} />;
    if (data.items.length === 0) return <EmptyState icon={ScrollText} title={AUDIT_TEXT.EMPTY} />;
    return (
      <Table headers={AUDIT_HEADERS} sort={undefined} onSort={() => undefined}>
        {data.items.map((entry) => {
          const kind = AUDIT_ACTIONS[entry.action];
          return (
            <tr key={entry.id} className="hover:bg-slate-50">
              <td className={`${CELL} text-muted pl-3`}>{formatShort(entry.at)}</td>
              <td className={CELL}>
                <span className="block font-medium">{entry.actor.name}</span>
                <span className="text-muted">{entry.actor.email}</span>
              </td>
              <td className={CELL}>
                <Badge tone={kind.tone}>{kind.label}</Badge>
              </td>
              <td className={CELL}>{entry.tenant ?? AUDIT_TEXT.PLATFORM}</td>
              <td className={`${CELL} whitespace-normal`}>{entry.details}</td>
            </tr>
          );
        })}
      </Table>
    );
  };

  return (
    <Page isFitted>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <SearchInput
          label={AUDIT_TEXT.SEARCH}
          placeholder={AUDIT_TEXT.SEARCH}
          value={search}
          onChange={({ target }) => setSearch(target.value)}
          className="h-8.5 w-full bg-white sm:w-80"
        />
        <FilterSelect
          label={AUDIT_TEXT.ACTION}
          options={ACTION_OPTIONS}
          value={action}
          onChange={setAction}
        />
        <FilterSelect
          label={AUDIT_TEXT.DEALERSHIP}
          options={(loaded?.tenants ?? []).map((name) => ({ value: name, label: name }))}
          value={tenant}
          onChange={setTenant}
        />
      </div>
      {content()}
    </Page>
  );
}
