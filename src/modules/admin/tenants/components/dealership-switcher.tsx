'use client';

import { Check } from 'lucide-react';
import { useState } from 'react';
import { useGetWorkspaceQuery } from '@/modules/workspace';
import { SwitcherMenu } from '@/shared/components/layout/switcher-menu';
import { Avatar } from '@/shared/components/ui/avatar';
import { SearchInput } from '@/shared/components/ui/search-input';
import { useDebounce } from '@/shared/hooks/use-debounce';
import { useViewDealership } from '../hooks/use-view-dealership';
import { useGetTenantsQuery } from '../tenants.api';
import { SWITCHER_LIMIT, TENANTS_TEXT } from '../tenants.constants';
import type { DealershipOptionsProps, DealershipSwitcherProps } from '../tenants.types';

const NOTE = 'text-muted px-3 py-2';

/** The dealerships to pick from, with a search in the backend. */
function DealershipOptions({ currentId, isDisabled, onPick }: DealershipOptionsProps) {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search.trim());
  const { data, error } = useGetTenantsQuery({
    page: 1,
    limit: SWITCHER_LIMIT,
    search: debouncedSearch || undefined,
  });

  return (
    <>
      <SearchInput
        label={TENANTS_TEXT.SEARCH}
        placeholder={TENANTS_TEXT.SEARCH_SHORT}
        value={search}
        onChange={({ target }) => setSearch(target.value)}
        className="mb-1 h-8.5 shrink-0"
      />
      {error && <p className={NOTE}>{error.message}</p>}
      {!data && !error && <p className={NOTE}>{TENANTS_TEXT.LOADING}</p>}
      {data?.items.length === 0 && <p className={NOTE}>{TENANTS_TEXT.EMPTY}</p>}
      {data?.items.map(({ id, name, logo_url: logoUrl, location }) => (
        <button
          key={id}
          type="button"
          data-close
          disabled={isDisabled}
          onClick={() => onPick(id)}
          className="flex w-full shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-left hover:bg-slate-50 disabled:opacity-60"
        >
          <Avatar name={name} src={logoUrl} size="sm" />
          <span className="min-w-0 flex-1">
            <span className="block truncate font-medium">{name}</span>
            <span className="text-muted block truncate text-caption">{location.name}</span>
          </span>
          {id === currentId && <Check size={14} className="text-primary" />}
        </button>
      ))}
      {data && data.total > data.items.length && <p className={NOTE}>{TENANTS_TEXT.MORE}</p>}
    </>
  );
}

/** Top of the sidebar while a super admin views a dealership: opens another one without leaving the CRM. */
export function DealershipSwitcher({ tenant }: DealershipSwitcherProps) {
  const { data: workspace } = useGetWorkspaceQuery();
  const { view, isLoading } = useViewDealership();

  return (
    <SwitcherMenu
      label={TENANTS_TEXT.SWITCH}
      current={
        <>
          <Avatar name={tenant.name} />
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-button font-bold">{tenant.name}</span>
            <span className="text-muted block truncate text-caption">
              {workspace?.locations[0]?.name}
            </span>
          </span>
        </>
      }
    >
      <DealershipOptions
        currentId={tenant.id}
        isDisabled={isLoading}
        onPick={(id) => {
          if (id !== tenant.id) void view(id);
        }}
      />
    </SwitcherMenu>
  );
}
