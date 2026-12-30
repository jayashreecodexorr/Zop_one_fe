'use client';

import { CarFront, FileUp } from 'lucide-react';
import { useAppRouter } from '@/shared/hooks/use-app-router';
import { useState } from 'react';
import { useCan } from '@/modules/auth';
import { useLeadOptions } from '@/modules/leads';
import { ButtonLink } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { EmptyState, ErrorState } from '@/shared/components/ui/empty-state';
import { Page } from '@/shared/components/ui/page';
import { TableSkeleton } from '@/shared/components/ui/skeletons';
import { DEFAULT_PAGE_SIZE } from '@/shared/constants/pagination.constants';
import { ROUTES } from '@/shared/constants/routes.constants';
import { useGetInventorySummaryQuery, useGetVehiclesQuery } from '../inventory.api';
import { INVENTORY_TEXT, VEHICLE_COLUMNS } from '../inventory.constants';
import { FILTER_TEXT } from '../inventory-filters.constants';
import type { InventoryFilters, InventoryPageProps } from '../inventory-filters.types';
import { argsOf, chipsOf, clearedOf, queryOf, withoutGroup } from '../inventory-filters.utils';
import type { Vehicle, VehicleSort, VehicleSortKey } from '../inventory.types';
import { saveVehicleOrder } from '../inventory.utils';
import { FilterChips } from './filter-chips';
import { InventoryFilterButton } from './inventory-filter-button';
import { InventoryPagination } from './inventory-pagination';
import { InventorySummaryCards } from './inventory-summary-cards';
import { InventoryTable } from './inventory-table';

/**
 * Read-only stock from the DMS. The URL keeps the filters (the filter button and the header search
 * write it; the number cards only show counts); a vehicle opens its page.
 */
export function InventoryPage({ filters }: InventoryPageProps) {
  const router = useAppRouter();
  // The backend lets only integration managers import vehicles
  const canImport = useCan('integrations.manage');
  const query = queryOf(filters);
  const [shownQuery, setShownQuery] = useState(query);
  const [sort, setSort] = useState<VehicleSort>();
  const [page, setPage] = useState(1);
  // New filters start again from the first page
  if (shownQuery !== query) {
    setShownQuery(query);
    setPage(1);
  }
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);
  const { data: summary } = useGetInventorySummaryQuery();
  const { data, currentData, error, isFetching, refetch } = useGetVehiclesQuery(
    { ...argsOf(filters), page, limit, sort },
    { skip: summary?.is_connected === false },
  );
  const reset = () => setPage(1);
  const { labelOf } = useLeadOptions();
  const chips = chipsOf(filters, (status) => labelOf('availability', status));
  const applyFilters = (next: InventoryFilters) =>
    router.replace(`${ROUTES.INVENTORY}${queryOf(next)}`);

  /** Ascending, then descending, then the normal order again. */
  const toggleSort = (key: VehicleSortKey) => {
    setSort((current) => {
      if (current === key) return `-${key}`;
      return current === `-${key}` ? undefined : key;
    });
    reset();
  };

  /** Keeps the rows in view so ‹ › on the vehicle page walk them. */
  const openVehicle = (vehicle: Vehicle) => {
    saveVehicleOrder(data?.items.map((item) => item.id) ?? []);
    router.push(`${ROUTES.INVENTORY}/${vehicle.id}`);
  };

  if (summary && !summary.is_connected) {
    return (
      <Page>
        <Card>
          <EmptyState
            icon={CarFront}
            title={INVENTORY_TEXT.NO_INVENTORY}
            action={
              canImport && (
                <ButtonLink href={`${ROUTES.INVENTORY}/import`}>
                  <FileUp size={15} />
                  {INVENTORY_TEXT.IMPORT}
                </ButtonLink>
              )
            }
          />
        </Card>
      </Page>
    );
  }

  const emptyHint = () => {
    if (chips.length > 0) return FILTER_TEXT.EMPTY_HINT;
    return filters.search ? FILTER_TEXT.SEARCH_HINT : INVENTORY_TEXT.EMPTY_HINT;
  };

  const content = () => {
    if (error) return <ErrorState message={error.message} onRetry={() => void refetch()} />;
    if (!data || (!currentData && data.items.length === 0)) {
      return <TableSkeleton headers={VEHICLE_COLUMNS} rows={12} isFlush />;
    }
    if (data.items.length === 0) {
      return <EmptyState icon={CarFront} title={INVENTORY_TEXT.EMPTY} hint={emptyHint()} />;
    }
    return (
      <>
        <div className="flex min-h-0 flex-1 flex-col overflow-x-auto [&_th]:text-caption [&_th]:tracking-wide [&_th]:uppercase [&_th_button]:uppercase [&_thead]:bg-[color-mix(in_srgb,var(--color-tint)_60%,white)]">
          <div className="flex min-h-0 min-w-320 flex-1 flex-col">
            {currentData ? (
              <InventoryTable
                vehicles={currentData.items}
                sort={sort}
                onSort={toggleSort}
                onOpen={openVehicle}
              />
            ) : (
              <TableSkeleton headers={VEHICLE_COLUMNS} rows={12} isFlush />
            )}
          </div>
        </div>
        <InventoryPagination
          list={data}
          isFetching={isFetching}
          onPageChange={setPage}
          onLimitChange={(next) => {
            setLimit(next);
            reset();
          }}
        />
      </>
    );
  };

  return (
    <Page isFitted>
      <div className="flex shrink-0 gap-2">
        <div className="min-w-0 flex-1">
          <InventorySummaryCards summary={summary} />
        </div>
        <div className="border-line rounded-card shadow-card flex items-center gap-2 border bg-white px-3">
          <InventoryFilterButton filters={filters} onApply={applyFilters} />
          {canImport && (
            <ButtonLink href={`${ROUTES.INVENTORY}/import`}>
              <FileUp size={15} />
              {INVENTORY_TEXT.IMPORT}
            </ButtonLink>
          )}
        </div>
      </div>
      <section className="border-line rounded-card shadow-card flex min-h-0 flex-1 flex-col overflow-hidden border bg-white">
        <FilterChips
          chips={chips}
          onRemove={(group) => applyFilters(withoutGroup(filters, group))}
          onClear={() => applyFilters(clearedOf(filters))}
        />
        {content()}
      </section>
    </Page>
  );
}
