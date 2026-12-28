import { skipToken } from '@reduxjs/toolkit/query';
import { ArrowUpRight, CircleCheck, Copy, Star } from 'lucide-react';
import Link from 'next/link';
import { useGetVehicleQuery, VEHICLE_STATUSES } from '@/modules/inventory';
import { ActionMenu } from '@/shared/components/ui/action-menu';
import { Badge } from '@/shared/components/ui/badge';
import { DetailGrid } from '@/shared/components/ui/detail-grid';
import { IconButton } from '@/shared/components/ui/icon-button';
import { ROUTES } from '@/shared/constants/routes.constants';
import { moneyOrDash, textOrDash } from '@/shared/utils/display-value';
import { formatNumber } from '@/shared/utils/format-currency';
import { notify } from '@/shared/utils/notify';
import { useUpdateVehicleInterestMutation } from '../vehicle-interest.api';
import { VEHICLE_INTEREST_TEXT } from '../vehicle-interest.constants';
import type { InterestSectionProps } from './vehicle-interest-props.types';
import { VehiclePhotos } from './vehicle-photos';

/** Photos and stock details of the vehicle, from the inventory. */
export function InterestVehicle({ vehicle }: InterestSectionProps) {
  const [update] = useUpdateVehicleInterestMutation();
  const { inventory, vin } = vehicle;
  // Interior, transmission and drivetrain are only on the detail; the DMS may not send them
  const { data: detail } = useGetVehicleQuery(inventory?.id ?? skipToken);
  const spec = detail?.spec;

  const copy = (text: string, message: string) =>
    void navigator.clipboard.writeText(text).then(() => notify.success(message));

  const setPrimary = () =>
    void update({ id: vehicle.id, body: { is_primary: true } }).then(({ error }) =>
      error ? notify.error(error.message) : notify.success(VEHICLE_INTEREST_TEXT.PRIMARY_SAVED),
    );

  return (
    <div className="grid gap-5 pb-2 @lg:grid-cols-[242px_minmax(0,1fr)] [@media(min-height:850px)]:@lg:grid-cols-[380px_minmax(0,1fr)]">
      <VehiclePhotos vehicle={vehicle} />
      <div className="flex min-w-0 flex-col gap-1.5">
        <h3 className="truncate text-lg leading-6 font-bold" title={vehicle.name}>
          {vehicle.name}
        </h3>
        <div className="flex flex-wrap items-center gap-2 [&_.lucide-star]:fill-current">
          {vehicle.is_primary && (
            <Badge tone="neutral" icon={Star}>
              {VEHICLE_INTEREST_TEXT.PRIMARY_BADGE}
            </Badge>
          )}
          {inventory ? (
            <Badge
              tone={VEHICLE_STATUSES[inventory.availability].tone}
              {...(inventory.availability === 'in_stock' && { icon: CircleCheck })}
            >
              {VEHICLE_STATUSES[inventory.availability].label}
            </Badge>
          ) : (
            <Badge tone="neutral">{VEHICLE_INTEREST_TEXT.NOT_IN_STOCK}</Badge>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 text-[13px]">
          {inventory && (
            <p>
              {VEHICLE_INTEREST_TEXT.STOCK}
              {inventory.stock_number}
            </p>
          )}
          <p className="flex min-w-0 items-center gap-1.5">
            <span className="text-muted text-xs">{VEHICLE_INTEREST_TEXT.VIN}</span>
            <span className="truncate">{textOrDash(vin)}</span>
            {vin && (
              <IconButton
                icon={Copy}
                label={VEHICLE_INTEREST_TEXT.COPY_VIN}
                iconSize={14}
                className="size-6!"
                onClick={() => copy(vin, VEHICLE_INTEREST_TEXT.VIN_COPIED)}
              />
            )}
          </p>
        </div>
        <div className="[&_dd]:mt-0 [&_dd]:font-semibold [&_dl]:gap-y-1.5">
          <DetailGrid
            items={[
              {
                label: VEHICLE_INTEREST_TEXT.PRICE,
                value: moneyOrDash(inventory?.advertised_price ?? null),
              },
              {
                label: VEHICLE_INTEREST_TEXT.ODOMETER,
                value: textOrDash(inventory && `${formatNumber(inventory.odometer_km)} km`),
              },
              {
                label: VEHICLE_INTEREST_TEXT.COLOUR,
                value: textOrDash(inventory?.exterior_colour),
              },
              { label: VEHICLE_INTEREST_TEXT.INTERIOR, value: textOrDash(spec?.interior) },
              { label: VEHICLE_INTEREST_TEXT.TRANSMISSION, value: textOrDash(spec?.transmission) },
              { label: VEHICLE_INTEREST_TEXT.DRIVETRAIN, value: textOrDash(spec?.drivetrain) },
            ]}
          />
        </div>
        <div className="mt-auto flex items-center justify-between gap-2">
          {inventory && (
            <Link
              href={`${ROUTES.INVENTORY}/${inventory.id}`}
              className="inline-flex items-center gap-1 text-sm font-medium underline underline-offset-2"
            >
              {VEHICLE_INTEREST_TEXT.VIEW_INVENTORY}
              <ArrowUpRight size={14} />
            </Link>
          )}
          {(inventory ?? !vehicle.is_primary) && (
            <ActionMenu
              label={VEHICLE_INTEREST_TEXT.ACTIONS}
              actions={[
                ...(vehicle.is_primary ? [] : [VEHICLE_INTEREST_TEXT.SET_PRIMARY]),
                ...(inventory ? [VEHICLE_INTEREST_TEXT.COPY_STOCK] : []),
              ]}
              onSelect={(action) => {
                if (action === VEHICLE_INTEREST_TEXT.SET_PRIMARY) setPrimary();
                else if (inventory)
                  copy(inventory.stock_number, VEHICLE_INTEREST_TEXT.STOCK_COPIED);
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
