import { Activity, Camera, ChevronRight, File, StickyNote } from 'lucide-react';
import Link from 'next/link';
import { ROUTES } from '@/shared/constants/routes.constants';
import { VEHICLE_INTEREST_TEXT } from '../vehicle-interest.constants';
import type { InterestSectionProps } from './vehicle-interest-props.types';

const ITEM = 'flex min-w-0 items-center gap-3 text-sm font-medium';

/** Links to the records of the vehicle, in one row at the bottom of the tab. */
export function VehicleLinks({ vehicle }: InterestSectionProps) {
  const links = [
    [Camera, VEHICLE_INTEREST_TEXT.PHOTOS, vehicle.photos.length],
    [StickyNote, VEHICLE_INTEREST_TEXT.NOTES, undefined],
    [File, VEHICLE_INTEREST_TEXT.DOCUMENTS, undefined],
    [Activity, VEHICLE_INTEREST_TEXT.ACTIVITY, undefined],
  ] as const;

  return (
    <nav className="border-line grid grid-cols-2 gap-3 border-t pt-3.5 @xl:flex @xl:justify-between @xl:px-1.5">
      {links.map(([Icon, label, count]) => {
        const text = (
          <>
            <Icon size={19} strokeWidth={1.75} className="shrink-0" />
            <span className="truncate">
              {label}
              {count !== undefined && ` (${count})`}
            </span>
          </>
        );
        return vehicle.inventory ? (
          <Link
            key={label}
            href={`${ROUTES.INVENTORY}/${vehicle.inventory.id}`}
            className={`${ITEM} hover:underline`}
          >
            {text}
            <ChevronRight size={16} className="shrink-0" />
          </Link>
        ) : (
          <span key={label} className={`${ITEM} text-muted`}>
            {text}
          </span>
        );
      })}
    </nav>
  );
}
