import { Car, Plus } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import {
  coverOf,
  useGetVehiclesQuery,
  VEHICLE_STATUS_TONES,
  vehicleName,
} from '@/modules/inventory';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { SearchInput } from '@/shared/components/ui/search-input';
import { useDebounce } from '@/shared/hooks/use-debounce';
import { kmOrDash } from '@/shared/utils/display-value';
import { formatCurrency } from '@/shared/utils/format-currency';
import { useLeadOptions } from '../../hooks/use-lead-options';
import { CREATE_LEAD_TEXT, VEHICLE_RESULTS_LIMIT } from './lead-create.constants';
import type { VehicleInterestSectionProps } from './lead-create.types';
import { SectionCard } from './section-card';

const CONDITIONS = { new: 'New', used: 'Used' } as const;

/** Vehicles come only from the inventory, in stock or in transit (not sold); one of them is the primary. */
export function VehicleInterestSection({
  vehicles,
  primaryId,
  onAdd,
  onRemove,
  onMakePrimary,
}: VehicleInterestSectionProps) {
  const { labelOf } = useLeadOptions();
  const [search, setSearch] = useState('');
  // The search shows until a vehicle is picked, then again from "Add another vehicle"
  const [isSearching, setIsSearching] = useState(false);
  const query = useDebounce(search.trim());
  const { data, isFetching } = useGetVehiclesQuery(
    { search: query, is_available: true, page: 1, limit: VEHICLE_RESULTS_LIMIT },
    { skip: !query },
  );
  const results = query ? data?.items : undefined;
  const showsSearch = vehicles.length === 0 || isSearching;
  const meta = vehicles.length > 0 ? `${vehicles.length} ${CREATE_LEAD_TEXT.SELECTED}` : undefined;

  return (
    <SectionCard number={3} title={CREATE_LEAD_TEXT.VEHICLES} meta={meta}>
      {showsSearch && (
        <SearchInput
          label={CREATE_LEAD_TEXT.SEARCH_INVENTORY}
          placeholder={CREATE_LEAD_TEXT.SEARCH_PLACEHOLDER}
          value={search}
          autoFocus={isSearching}
          onChange={({ target }) => setSearch(target.value)}
          className="h-9 rounded-lg border-line bg-white"
        />
      )}
      {showsSearch && query && (
        <div className="rounded-lg border border-line px-3">
          {isFetching && !results && (
            <p className="text-muted py-3">{CREATE_LEAD_TEXT.SEARCHING}</p>
          )}
          {results?.length === 0 && (
            <p className="text-muted py-3">{CREATE_LEAD_TEXT.NO_VEHICLES_FOUND}</p>
          )}
          <ul className="divide-line divide-y">
            {results?.map((vehicle) => {
              const name = vehicleName(vehicle);
              const isAdded = vehicles.some(({ id }) => id === vehicle.id);
              return (
                <li key={vehicle.id} className="flex items-center gap-3 py-2">
                  <span className="min-w-0 flex-1 truncate">
                    <span className="font-semibold">{name}</span>
                    {vehicle.availability === 'in_transit' && (
                      <span className="ml-1.5">
                        <Badge tone={VEHICLE_STATUS_TONES.in_transit}>
                          {labelOf('availability', vehicle.availability)}
                        </Badge>
                      </span>
                    )}
                    <span className="text-muted">
                      {' '}
                      • {CREATE_LEAD_TEXT.STOCK}
                      {vehicle.stock_number} • {formatCurrency(vehicle.advertised_price)}
                    </span>
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={isAdded}
                    aria-label={`${CREATE_LEAD_TEXT.ADD} ${name}`}
                    onClick={() => {
                      onAdd(vehicle);
                      setSearch('');
                      setIsSearching(false);
                    }}
                  >
                    {isAdded ? CREATE_LEAD_TEXT.ADDED : CREATE_LEAD_TEXT.ADD}
                  </Button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {vehicles.length > 0 && (
        <ul aria-label={CREATE_LEAD_TEXT.VEHICLES} className="flex flex-col gap-2.5">
          {vehicles.map((vehicle) => {
            const name = vehicleName(vehicle);
            const isPrimary = vehicle.id === primaryId;
            const cover = coverOf(vehicle);
            return (
              <li
                key={vehicle.id}
                className="flex items-center gap-3.5 rounded-lg border border-line bg-panel p-3.5"
              >
                {cover ? (
                  <Image
                    src={cover}
                    alt=""
                    width={56}
                    height={40}
                    className="h-10 w-14 shrink-0 rounded-md bg-white object-cover"
                  />
                ) : (
                  <span className="text-muted flex h-10 w-14 shrink-0 items-center justify-center rounded-md bg-white">
                    <Car size={18} />
                  </span>
                )}
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="font-bold">
                    {name} <span className="ml-1">{formatCurrency(vehicle.advertised_price)}</span>
                  </span>
                  <span className="text-compact text-muted">
                    {CREATE_LEAD_TEXT.STOCK}
                    {vehicle.stock_number} · {kmOrDash(vehicle.odometer_km)} ·{' '}
                    {CONDITIONS[vehicle.condition]}
                    {vehicle.exterior_colour && ` · ${vehicle.exterior_colour}`}
                  </span>
                  <span className="flex flex-wrap gap-1.5">
                    <Badge tone={VEHICLE_STATUS_TONES[vehicle.availability]}>
                      {labelOf('availability', vehicle.availability)}
                    </Badge>
                    {isPrimary ? (
                      <Badge tone="primary">{CREATE_LEAD_TEXT.PRIMARY}</Badge>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onMakePrimary(vehicle.id)}
                        aria-label={`${CREATE_LEAD_TEXT.MAKE_PRIMARY}: ${name}`}
                        className="text-primary text-xs font-medium hover:underline"
                      >
                        {CREATE_LEAD_TEXT.MAKE_PRIMARY}
                      </button>
                    )}
                  </span>
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  aria-label={`${CREATE_LEAD_TEXT.REMOVE} ${name}`}
                  onClick={() => onRemove(vehicle.id)}
                >
                  {CREATE_LEAD_TEXT.REMOVE}
                </Button>
              </li>
            );
          })}
        </ul>
      )}
      {!showsSearch && (
        <button
          type="button"
          onClick={() => setIsSearching(true)}
          className="text-primary flex items-center gap-1 self-start text-sm font-medium hover:underline"
        >
          <Plus size={15} />
          {CREATE_LEAD_TEXT.ADD_ANOTHER}
        </button>
      )}
    </SectionCard>
  );
}
