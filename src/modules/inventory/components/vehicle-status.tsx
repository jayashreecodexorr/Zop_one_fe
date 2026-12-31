import Link from 'next/link';
import { useLeadOptions } from '@/modules/leads';
import { ROUTES } from '@/shared/constants/routes.constants';
import { TONE_CLASSES } from '@/shared/constants/colors.constants';
import { cn } from '@/shared/utils/cn';
import { INVENTORY_TEXT, STATUS_DOTS, VEHICLE_STATUS_TONES } from '../inventory.constants';
import type { LeadCountProps, VehicleStatusProps } from '../inventory.types';

/** Status chip with a dot, and the state from ZOP below. */
export function VehicleStatus({ vehicle }: VehicleStatusProps) {
  const { labelOf } = useLeadOptions();
  return (
    <span className="flex flex-col">
      <span
        className={cn(
          'flex w-fit items-center gap-1.5 rounded-md px-1.5 py-0.5 text-xs font-semibold',
          TONE_CLASSES[VEHICLE_STATUS_TONES[vehicle.availability]],
        )}
      >
        <span className={cn('size-1.5 rounded-full', STATUS_DOTS[vehicle.availability])} />
        {labelOf('availability', vehicle.availability)}
      </span>
      {vehicle.sub_status && <span className="text-muted text-caption">{vehicle.sub_status}</span>}
    </span>
  );
}

/** Opens the leads list with only the leads that want this vehicle. */
export function LeadCount({ vehicle }: LeadCountProps) {
  if (vehicle.lead_count === 0)
    return <span className="text-muted">{INVENTORY_TEXT.NO_LEADS}</span>;
  return (
    <Link
      href={`${ROUTES.LEADS}?vehicle=${vehicle.id}`}
      aria-label={INVENTORY_TEXT.OPEN_LEADS}
      onClick={(event) => event.stopPropagation()}
      className="bg-tint text-primary rounded-md px-2 py-0.5 text-xs font-semibold hover:underline"
    >
      {vehicle.lead_count}
    </Link>
  );
}
