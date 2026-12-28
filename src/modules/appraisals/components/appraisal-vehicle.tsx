import { Camera, Copy } from 'lucide-react';
import { useRef } from 'react';
import { Button } from '@/shared/components/ui/button';
import { DetailGrid } from '@/shared/components/ui/detail-grid';
import { IconButton } from '@/shared/components/ui/icon-button';
import { PhotoGallery } from '@/shared/components/ui/photo-gallery';
import { labelOf, textOrDash } from '@/shared/utils/display-value';
import { notify } from '@/shared/utils/notify';
import { useAddAppraisalPhotoMutation } from '../appraisals.api';
import {
  APPRAISAL_TEXT,
  DRIVETRAIN_OPTIONS,
  FUEL_OPTIONS,
  TRANSMISSION_OPTIONS,
} from '../appraisals.constants';
import { kmOrDash, vehicleName } from '../appraisals.utils';
import type { AppraisalSectionProps } from './appraisal-props.types';

/** Photos of the customer's vehicle and what it is. */
export function AppraisalVehicle({ appraisal }: AppraisalSectionProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [addPhoto, { isLoading }] = useAddAppraisalPhotoMutation();

  return (
    <div className="grid shrink-0 gap-x-5 gap-y-3 pb-1.5 @lg:grid-cols-[240px_minmax(0,1fr)] [@media(min-height:850px)]:@lg:grid-cols-[360px_minmax(0,1fr)]">
      <PhotoGallery photos={appraisal.photos} alt={APPRAISAL_TEXT.PHOTO_OF} />
      <div className="flex min-w-0 flex-col gap-2">
        <h2 className="text-lg font-bold">{vehicleName(appraisal)}</h2>
        <p className="flex min-h-6 items-center gap-1.5 text-sm">
          <span className="text-muted text-xs">{APPRAISAL_TEXT.VIN}</span>
          {textOrDash(appraisal.vin)}
          {appraisal.vin && (
            <IconButton
              icon={Copy}
              label={APPRAISAL_TEXT.COPY_VIN}
              iconSize={14}
              className="size-6!"
              onClick={() =>
                void navigator.clipboard
                  .writeText(appraisal.vin ?? '')
                  .then(() => notify.success(APPRAISAL_TEXT.COPIED))
              }
            />
          )}
        </p>
        <DetailGrid
          items={[
            { label: APPRAISAL_TEXT.ODOMETER, value: kmOrDash(appraisal.odometer_km) },
            {
              label: APPRAISAL_TEXT.TRANSMISSION,
              value: labelOf(TRANSMISSION_OPTIONS, appraisal.transmission),
            },
            {
              label: APPRAISAL_TEXT.DRIVETRAIN,
              value: labelOf(DRIVETRAIN_OPTIONS, appraisal.drivetrain),
            },
          ]}
        />
        <DetailGrid
          columns={4}
          items={[
            { label: APPRAISAL_TEXT.EXTERIOR, value: textOrDash(appraisal.exterior_colour) },
            { label: APPRAISAL_TEXT.INTERIOR, value: textOrDash(appraisal.interior_colour) },
            { label: APPRAISAL_TEXT.FUEL, value: labelOf(FUEL_OPTIONS, appraisal.fuel_type) },
            { label: APPRAISAL_TEXT.KEYS, value: appraisal.key_count ?? '—' },
          ]}
        />
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={({ target }) => {
            const file = target.files?.[0];
            if (file) {
              void addPhoto({ id: appraisal.id, file }).then(({ error }) =>
                error ? notify.error(error.message) : notify.success(APPRAISAL_TEXT.PHOTO_ADDED),
              );
            }
            target.value = '';
          }}
        />
        <Button
          variant="outline"
          size="sm"
          className="h-7! self-start"
          disabled={isLoading}
          onClick={() => fileRef.current?.click()}
        >
          <Camera size={15} />
          {APPRAISAL_TEXT.ADD_PHOTOS}
        </Button>
      </div>
    </div>
  );
}
