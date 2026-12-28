import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { Dialog } from '@/shared/components/ui/dialog';
import { IconButton } from '@/shared/components/ui/icon-button';
import { VEHICLE_INTEREST_TEXT } from '../vehicle-interest.constants';
import type { PhotosDialogProps } from './vehicle-interest-props.types';

/** Every photo of the vehicle, one at a time; after the last comes the first. */
export function PhotosDialog({ photos, start, onClose }: PhotosDialogProps) {
  const [index, setIndex] = useState(start);
  const move = (step: number) => setIndex((index + step + photos.length) % photos.length);

  return (
    <Dialog title={VEHICLE_INTEREST_TEXT.PHOTOS} size="lg" onClose={onClose}>
      <div className="flex flex-col gap-3">
        <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-slate-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photos[index]}
            alt={`${VEHICLE_INTEREST_TEXT.PHOTO_OF} ${index + 1}`}
            className="size-full object-contain"
          />
        </div>
        <div className="flex items-center justify-center gap-3 text-sm">
          <IconButton
            icon={ChevronLeft}
            label={VEHICLE_INTEREST_TEXT.PREVIOUS_PHOTO}
            onClick={() => move(-1)}
          />
          <span aria-live="polite">
            {index + 1} / {photos.length}
          </span>
          <IconButton
            icon={ChevronRight}
            label={VEHICLE_INTEREST_TEXT.NEXT_PHOTO}
            onClick={() => move(1)}
          />
        </div>
      </div>
    </Dialog>
  );
}
