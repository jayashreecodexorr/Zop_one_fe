import { Car, Globe } from 'lucide-react';
import Image from 'next/image';
import type { useLeadOptions } from '@/modules/leads';
import { DateCell } from '@/shared/components/ui/date-cell';
import type { TableCells } from '@/shared/components/ui/data-table.types';
import { kmOrDash } from '@/shared/utils/display-value';
import { formatCurrency } from '@/shared/utils/format-currency';
import { formatDay } from '@/shared/utils/format-date';
import { INVENTORY_TEXT } from '../inventory.constants';
import type { Vehicle } from '../inventory.types';
import { coverOf, photoCountOf, vehicleName } from '../inventory.utils';
import { DaysInStockBadge } from './days-in-stock-badge';
import { ReadyRing } from './ready-ring';
import { LeadCount, VehicleStatus } from './vehicle-status';

const SMALL = 'text-muted block text-caption';

/** How each column of the inventory looks; the backend only says which ones show. */
export const vehicleCellsOf = (
  labelOf: ReturnType<typeof useLeadOptions>['labelOf'],
  onOpen: (vehicle: Vehicle) => void,
): TableCells<Vehicle> => ({
  photo: (vehicle) => {
    const cover = coverOf(vehicle);
    return (
      <span className="bg-page relative flex h-13 w-19 items-center justify-center overflow-hidden rounded-md">
        {cover ? (
          <Image src={cover} alt="" width={76} height={52} className="object-contain" />
        ) : (
          <Car size={22} className="text-muted" />
        )}
        <span className="absolute right-0.5 bottom-0.5 rounded bg-slate-900/70 px-1 text-micro font-semibold text-white">
          {cover ? photoCountOf(vehicle) : INVENTORY_TEXT.NO_PHOTOS}
        </span>
      </span>
    );
  },
  vehicle: (vehicle) => (
    <>
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onOpen(vehicle);
        }}
        className="text-left text-sm font-semibold hover:underline"
      >
        {vehicleName(vehicle)}
      </button>
      <span className={SMALL}>
        {vehicle.vin} · {INVENTORY_TEXT.STOCK}
        {vehicle.stock_number}
      </span>
      <span className={SMALL}>
        {[vehicle.exterior_colour, vehicle.odometer_km !== null && kmOrDash(vehicle.odometer_km)]
          .filter(Boolean)
          .join(' · ')}
      </span>
    </>
  ),
  readiness: ({ readiness }) => <ReadyRing value={readiness} />,
  availability: (vehicle) => <VehicleStatus vehicle={vehicle} />,
  days_in_stock: ({ days_in_stock: days, stocked_at: at }) => (
    <>
      <DaysInStockBadge days={days} />
      <span className={SMALL}>{formatDay(at)}</span>
    </>
  ),
  odometer_km: ({ odometer_km: km }) => kmOrDash(km),
  advertised_price: ({ advertised_price: price }) => <b>{formatCurrency(price)}</b>,
  lead_count: (vehicle) => <LeadCount vehicle={vehicle} />,
  website: ({ website_url: url }) =>
    url ? (
      // A new tab; the click does not open the vehicle row
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={INVENTORY_TEXT.OPEN_WEBSITE}
        title={INVENTORY_TEXT.OPEN_WEBSITE}
        onClick={(event) => event.stopPropagation()}
        className="text-info hover:bg-info-soft inline-flex size-7 items-center justify-center rounded-md"
      >
        <Globe size={18} />
      </a>
    ) : (
      <span title={INVENTORY_TEXT.NOT_ON_WEBSITE} className="text-muted pl-2">
        —
      </span>
    ),
  created_at: ({ created_at: at }) => <DateCell at={at} />,
  updated_at: ({ updated_at: at }) => <DateCell at={at} />,
  body_style: ({ body_style: style }) => labelOf('body_style', style),
  transmission: ({ transmission }) => labelOf('transmission', transmission),
  drivetrain: ({ drivetrain }) => labelOf('drivetrain', drivetrain),
  fuel_type: ({ fuel_type: fuel }) => labelOf('fuel_type', fuel),
});
