import { Car, Globe } from 'lucide-react';
import Image from 'next/image';
import { kmOrDash } from '@/shared/utils/display-value';
import { formatCurrency } from '@/shared/utils/format-currency';
import { formatDay, formatTime } from '@/shared/utils/format-date';
import { cn } from '@/shared/utils/cn';
import { INVENTORY_TEXT } from '../inventory.constants';
import type { DateCellProps, InventoryRowProps } from '../inventory.types';
import { coverOf, photoCountOf, vehicleName } from '../inventory.utils';
import { DaysInStockBadge } from './days-in-stock-badge';
import { ReadyRing } from './ready-ring';
import { LeadCount, VehicleStatus } from './vehicle-status';

const CELL = 'px-1.5 py-2';

function DateCell({ at, className }: DateCellProps) {
  return (
    <td className={cn(CELL, className)}>
      <span className="block whitespace-nowrap">{formatDay(at)}</span>
      <span className="text-muted block text-caption">{formatTime(at)}</span>
    </td>
  );
}

export function InventoryRow({ vehicle, onOpen }: InventoryRowProps) {
  const {
    vin,
    stock_number: stockNumber,
    exterior_colour: color,
    odometer_km: kilometres,
  } = vehicle;
  const cover = coverOf(vehicle);
  return (
    <tr onClick={onOpen} className="cursor-pointer hover:bg-slate-50">
      <td className={`${CELL} pl-3`}>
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
      </td>
      <td className={CELL}>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onOpen();
          }}
          className="text-left hover:underline text-sm font-semibold"
        >
          {vehicleName(vehicle)}
        </button>
        <span className="text-muted block text-caption">
          {vin} · {INVENTORY_TEXT.STOCK}
          {stockNumber}
        </span>
        <span className="text-muted block text-caption">
          {[color, kilometres !== null && kmOrDash(kilometres)].filter(Boolean).join(' · ')}
        </span>
      </td>
      <td className={CELL}>
        <ReadyRing value={vehicle.readiness} />
      </td>
      <td className={CELL}>
        <VehicleStatus vehicle={vehicle} />
      </td>
      <td className={CELL}>
        <DaysInStockBadge days={vehicle.days_in_stock} />
        <span className="text-muted block text-caption">{formatDay(vehicle.stocked_at)}</span>
      </td>
      <td className={CELL}>{kmOrDash(kilometres)}</td>
      <td className={`${CELL} font-bold`}>{formatCurrency(vehicle.advertised_price)}</td>
      <td className={CELL}>
        <LeadCount vehicle={vehicle} />
      </td>
      <td className={CELL}>
        {vehicle.website_url ? (
          // A new tab; the click does not open the vehicle row
          <a
            href={vehicle.website_url}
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
        )}
      </td>
      <DateCell at={vehicle.created_at} />
      <DateCell at={vehicle.updated_at} className="pr-3" />
    </tr>
  );
}
