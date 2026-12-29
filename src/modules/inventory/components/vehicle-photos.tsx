import { ImageOff } from 'lucide-react';
import Image from 'next/image';
import { Card } from '@/shared/components/ui/card';
import { EmptyState } from '@/shared/components/ui/empty-state';
import { INVENTORY_TEXT } from '../inventory.constants';
import type { VehicleSectionProps } from '../inventory.types';
import { coverOf } from '../inventory.utils';

/** Every photo ZOP has, in rows; only to look at. */
export function VehiclePhotos({ vehicle }: VehicleSectionProps) {
  // A vehicle may have only its main photo
  const cover = coverOf(vehicle);
  const photos = vehicle.photos.length === 0 && cover ? [cover] : vehicle.photos;
  if (photos.length === 0) {
    return (
      <Card>
        <EmptyState icon={ImageOff} title={INVENTORY_TEXT.NO_PHOTOS} />
      </Card>
    );
  }
  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
      {photos.map((photo, index) => (
        <li
          key={`${photo}-${index}`}
          className="bg-page rounded-card border-line relative aspect-[4/3] overflow-hidden border"
        >
          <Image
            src={photo}
            alt={`${INVENTORY_TEXT.PHOTO} ${index + 1}`}
            fill
            className="object-contain p-3"
          />
        </li>
      ))}
    </ul>
  );
}
