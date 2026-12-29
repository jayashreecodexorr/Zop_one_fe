import { CarFront, Plus, Star } from 'lucide-react';
import { ButtonLink } from '@/shared/components/ui/button';
import { editLeadPath } from '@/shared/constants/routes.constants';
import { cn } from '@/shared/utils/cn';
import { moneyOrDash } from '@/shared/utils/display-value';
import { VEHICLE_INTEREST_TEXT } from '../vehicle-interest.constants';
import type { VehiclePickerProps } from './vehicle-interest-props.types';

/** The title of the tab and one card per vehicle, three in a row; the star marks the primary one. */
export function VehiclePicker({ leadId, vehicles, value, onChange }: VehiclePickerProps) {
  return (
    <div className="flex flex-col gap-3.5 pb-4">
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <CarFront size={24} strokeWidth={1.75} className="shrink-0" />
          <h2 className="text-heading truncate font-bold">{VEHICLE_INTEREST_TEXT.TITLE}</h2>
          <span className="bg-tint min-w-5.5 rounded-full px-1.5 py-0.5 text-center text-xs font-medium">
            {vehicles.length}
          </span>
        </div>
        <ButtonLink href={editLeadPath(leadId)} variant="dark" size="sm">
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
                'flex min-w-0 items-center gap-2.5 rounded-md border-[1.5px] bg-white px-2 py-2 text-left',
                isActive ? 'border-ink' : 'border-line hover:border-slate-300',
              )}
            >
              <span className="flex h-10 w-15 shrink-0 items-center justify-center overflow-hidden rounded-md bg-slate-100">
                {vehicle.photos[0] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={vehicle.photos[0]} alt="" className="size-full object-contain" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1 text-compact leading-4.5 font-semibold">
                  <span className="truncate" title={vehicle.name}>
                    {vehicle.name}
                  </span>
                  {vehicle.is_primary && (
                    <Star
                      size={14}
                      className="shrink-0 fill-ink text-ink"
                      aria-label={VEHICLE_INTEREST_TEXT.PRIMARY}
                    />
                  )}
                </span>
                <span className="block truncate text-sm">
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
