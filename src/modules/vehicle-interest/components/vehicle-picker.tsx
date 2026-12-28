import { Car, Plus, Star } from 'lucide-react';
import { Badge } from '@/shared/components/ui/badge';
import { ButtonLink } from '@/shared/components/ui/button';
import { editLeadPath } from '@/shared/constants/routes.constants';
import { cn } from '@/shared/utils/cn';
import { moneyOrDash } from '@/shared/utils/display-value';
import { VEHICLE_INTEREST_TEXT } from '../vehicle-interest.constants';
import type { VehiclePickerProps } from './vehicle-interest-props.types';

/** The title of the tab and one card per vehicle, three in a row; the star marks the primary one. */
export function VehiclePicker({ leadId, vehicles, value, onChange }: VehiclePickerProps) {
  return (
    <div className="flex flex-col gap-2 pb-2">
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Car size={18} className="shrink-0" />
          <h2 className="text-heading truncate font-semibold">{VEHICLE_INTEREST_TEXT.TITLE}</h2>
          <Badge tone="neutral">{vehicles.length}</Badge>
        </div>
        <ButtonLink href={editLeadPath(leadId)} variant="dark" size="sm" className="h-7!">
          <Plus size={15} />
          {VEHICLE_INTEREST_TEXT.ADD_VEHICLE}
        </ButtonLink>
      </header>
      <div
        role="tablist"
        aria-label={VEHICLE_INTEREST_TEXT.PICKER}
        className="grid grid-cols-1 gap-2.5 @md:grid-cols-3"
      >
        {vehicles.map((vehicle) => {
          const isActive = vehicle.id === value;
          return (
            <button
              key={vehicle.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(vehicle.id)}
              className={cn(
                'rounded-card flex min-w-0 items-center gap-2.5 border-[1.5px] bg-white px-2 py-1 text-left',
                isActive ? 'border-ink' : 'border-line hover:border-slate-300',
              )}
            >
              <span className="flex h-9 w-15 shrink-0 items-center justify-center overflow-hidden rounded-md bg-slate-100">
                {vehicle.photos[0] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={vehicle.photos[0]} alt="" className="size-full object-contain" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1 text-[13px] leading-4.5 font-semibold">
                  <span className="truncate" title={vehicle.name}>
                    {vehicle.name}
                  </span>
                  {vehicle.is_primary && (
                    <Star
                      size={14}
                      className="shrink-0 fill-amber-400 text-amber-400"
                      aria-label={VEHICLE_INTEREST_TEXT.PRIMARY}
                    />
                  )}
                </span>
                <span className="block truncate text-xs">
                  {vehicle.inventory
                    ? moneyOrDash(vehicle.inventory.advertised_price)
                    : VEHICLE_INTEREST_TEXT.NOT_IN_STOCK}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
