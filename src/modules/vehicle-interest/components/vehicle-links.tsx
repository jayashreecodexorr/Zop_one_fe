import { Activity, Camera, ChevronRight, FileText, StickyNote } from 'lucide-react';
import Link from 'next/link';
import { ROUTES } from '@/shared/constants/routes.constants';
import { VEHICLE_INTEREST_TEXT } from '../vehicle-interest.constants';
import type { InterestSectionProps } from './vehicle-interest-props.types';

const ITEM = 'flex min-w-0 items-center gap-1.5 px-2 text-[13px] font-medium';

/** Links to the records of the vehicle, in one row at the bottom of the tab. */
export function VehicleLinks({ vehicle }: InterestSectionProps) {
  const links = [
    [Camera, VEHICLE_INTEREST_TEXT.PHOTOS, vehicle.photos.length],
    [StickyNote, VEHICLE_INTEREST_TEXT.NOTES, vehicle.notes_count],
    [FileText, VEHICLE_INTEREST_TEXT.DOCUMENTS, vehicle.documents_count],
    [Activity, VEHICLE_INTEREST_TEXT.ACTIVITY, undefined],
  ] as const;

  return (
    <nav className="border-line divide-line grid grid-cols-2 gap-y-3 divide-x border-t pt-2 @xl:grid-cols-4">
      {links.map(([Icon, label, count]) => {
        const text = (
          <>
            <Icon size={16} className="shrink-0" />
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
