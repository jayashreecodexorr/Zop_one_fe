import { useState } from 'react';
import { VEHICLE_INTEREST_TEXT } from '../vehicle-interest.constants';
import { PhotosDialog } from './photos-dialog';
import type { InterestSectionProps } from './vehicle-interest-props.types';

const THUMBS = 4;

/** The main photo, four small ones that replace it, and a tile that opens the rest. */
export function VehiclePhotos({ vehicle: { photos } }: InterestSectionProps) {
  const [shown, setShown] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const main = photos[shown] ?? photos[0];
  const more = photos.length - THUMBS - 1;

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <div className="aspect-[12/7] w-full overflow-hidden rounded-lg bg-slate-100">
        {main && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={main}
            alt={VEHICLE_INTEREST_TEXT.PHOTO_OF}
            className="size-full object-contain"
          />
        )}
      </div>
      <div className="grid grid-cols-5 gap-1.5">
        {photos.slice(1, THUMBS + 1).map((photo, index) => (
          <button
            key={`${photo}-${index}`}
            type="button"
            aria-label={`${VEHICLE_INTEREST_TEXT.PHOTO_OF} ${index + 2}`}
            onClick={() => setShown(index + 1)}
            className="aspect-[4/3] overflow-hidden rounded-md bg-slate-100"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt="" className="size-full object-contain" />
          </button>
        ))}
        {more > 0 && (
          <button
            type="button"
            aria-label={VEHICLE_INTEREST_TEXT.ALL_PHOTOS}
            onClick={() => setIsOpen(true)}
            className="bg-ink flex aspect-[4/3] items-center justify-center rounded-md text-sm font-semibold text-white"
          >
            +{more}
          </button>
        )}
      </div>
      {isOpen && (
        <PhotosDialog photos={photos} start={THUMBS + 1} onClose={() => setIsOpen(false)} />
      )}
    </div>
  );
}
