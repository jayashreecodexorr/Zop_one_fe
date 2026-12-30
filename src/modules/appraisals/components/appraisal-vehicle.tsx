import { Camera, Copy } from 'lucide-react';
import { useState } from 'react';
import { useLeadOptions } from '@/modules/leads';
import { Button } from '@/shared/components/ui/button';
import { DetailGrid } from '@/shared/components/ui/detail-grid';
import { IconButton } from '@/shared/components/ui/icon-button';
import { PhotoGallery } from '@/shared/components/ui/photo-gallery';
import { kmOrDash, textOrDash } from '@/shared/utils/display-value';
import { notify } from '@/shared/utils/notify';
import { APPRAISAL_TEXT } from '../appraisals.constants';
import { photoCaptions, vehicleName } from '../appraisals.utils';
import type { AppraisalSectionProps } from './appraisal-props.types';
import { PhotoDialog } from './photo-dialog';

/** Photos of the customer's vehicle and what it is. */
export function AppraisalVehicle({ appraisal }: AppraisalSectionProps) {
  const [isAdding, setIsAdding] = useState(false);
  const { labelOf } = useLeadOptions();
  const captions = photoCaptions(appraisal.photo_items, (view) => labelOf('photo_view', view));
  const photos = appraisal.photo_items.flatMap(({ url }, index) =>
    url ? [{ url, caption: captions[index] }] : [],
  );

  return (
    <div className="grid shrink-0 gap-x-5 gap-y-3 pb-1.5 @lg:grid-cols-[240px_minmax(0,1fr)] [@media(min-height:850px)]:@lg:grid-cols-[360px_minmax(0,1fr)]">
      <PhotoGallery
        photos={photos.map(({ url }) => url)}
        captions={photos.map(({ caption }) => caption)}
        alt={APPRAISAL_TEXT.PHOTO_OF}
      />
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
          columns={appraisal.seats === null ? 3 : 4}
          items={[
            { label: APPRAISAL_TEXT.ODOMETER, value: kmOrDash(appraisal.odometer_km) },
            {
              label: APPRAISAL_TEXT.TRANSMISSION,
              value: labelOf('transmission', appraisal.transmission),
            },
            {
              label: APPRAISAL_TEXT.DRIVETRAIN,
              value: labelOf('drivetrain', appraisal.drivetrain),
            },
            ...(appraisal.seats === null
              ? []
              : [{ label: APPRAISAL_TEXT.SEATS, value: appraisal.seats }]),
          ]}
        />
        <DetailGrid
          columns={4}
          items={[
            { label: APPRAISAL_TEXT.EXTERIOR, value: textOrDash(appraisal.exterior_colour) },
            { label: APPRAISAL_TEXT.INTERIOR, value: textOrDash(appraisal.interior_colour) },
            { label: APPRAISAL_TEXT.FUEL, value: labelOf('fuel_type', appraisal.fuel_type) },
            { label: APPRAISAL_TEXT.KEYS, value: appraisal.key_count ?? '—' },
          ]}
        />
        <Button
          variant="outline"
          size="sm"
          className="h-7! self-start"
          onClick={() => setIsAdding(true)}
        >
          <Camera size={15} />
          {APPRAISAL_TEXT.ADD_PHOTOS}
        </Button>
        {isAdding && <PhotoDialog appraisal={appraisal} onClose={() => setIsAdding(false)} />}
      </div>
    </div>
  );
}
