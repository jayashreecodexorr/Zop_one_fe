'use client';

import { Car, ChevronLeft, ChevronRight, Copy, Globe, SquareArrowOutUpRight } from 'lucide-react';
import Image from 'next/image';
import { useAppRouter } from '@/shared/hooks/use-app-router';
import { useLeadOptions } from '@/modules/leads';
import { Badge } from '@/shared/components/ui/badge';
import { IconButton } from '@/shared/components/ui/icon-button';
import { ROUTES } from '@/shared/constants/routes.constants';
import { cn } from '@/shared/utils/cn';
import { formatDateTime } from '@/shared/utils/format-date';
import { notify } from '@/shared/utils/notify';
import {
  COLOR_SWATCHES,
  INVENTORY_TEXT,
  READY_FULL,
  VEHICLE_STATUS_TONES,
} from '../inventory.constants';
import type { FieldRow, VehicleHeaderProps, VehicleSectionProps } from '../inventory.types';
import { coverOf, vehicleName } from '../inventory.utils';

const STAT = 'flex items-center gap-1.5 px-3';

function CopyValue({ label, value }: FieldRow) {
  return (
    <span className="flex items-center gap-1">
      {value}
      <button
        type="button"
        aria-label={`${label} ${value}`}
        onClick={() =>
          void navigator.clipboard
            .writeText(value)
            .then(() => notify.success(INVENTORY_TEXT.COPIED))
        }
        className="text-muted hover:text-primary rounded p-0.5"
      >
        <Copy size={13} />
      </button>
    </span>
  );
}

/** Days, front-line readiness, Carfax and inspection in one slim strip; the leads count is on its tab. */
function VehicleStats({ vehicle }: VehicleSectionProps) {
  const { readiness, carfax_url: carfaxUrl, checks } = vehicle;
  return (
    <dl
      aria-label={INVENTORY_TEXT.STATS}
      className="border-line divide-line flex flex-wrap divide-x rounded-lg border py-1.5 text-xs"
    >
      <div className={STAT}>
        <dt className="text-muted">{INVENTORY_TEXT.DAYS_LABEL}</dt>
        <dd className="font-semibold">{vehicle.days_in_stock}</dd>
      </div>
      <div className={STAT}>
        <dt className="text-muted">{INVENTORY_TEXT.FRONT_LINE}</dt>
        {readiness === undefined ? (
          <dd className="text-muted">{INVENTORY_TEXT.NONE}</dd>
        ) : (
          <dd
            className={cn(
              'font-semibold',
              readiness >= READY_FULL ? 'text-success' : 'text-warning',
            )}
          >
            {readiness}%
          </dd>
        )}
      </div>
      <div className={STAT}>
        <dt className="text-muted">{INVENTORY_TEXT.CARFAX}</dt>
        <dd>
          {carfaxUrl ? (
            <a
              href={carfaxUrl}
              target="_blank"
              rel="noreferrer"
              className="text-primary flex items-center gap-1 font-semibold hover:underline"
            >
              {INVENTORY_TEXT.VIEW_CARFAX}
              <SquareArrowOutUpRight size={12} />
            </a>
          ) : (
            <span className="text-muted">{INVENTORY_TEXT.NO_CARFAX}</span>
          )}
        </dd>
      </div>
      <div className={STAT}>
        <dt className="text-muted">{INVENTORY_TEXT.INSPECTION}</dt>
        {!checks && <dd className="text-muted">{INVENTORY_TEXT.NONE}</dd>}
        {checks?.is_inspected && (
          <dd className="text-success font-semibold">{INVENTORY_TEXT.DONE}</dd>
        )}
        {checks?.is_inspected === false && (
          <dd className="text-warning font-semibold">{INVENTORY_TEXT.PENDING}</dd>
        )}
      </div>
    </dl>
  );
}

/** Photo, name, stock number, VIN, status and the numbers; ‹ › walk the list the user came from. */
export function VehicleHeader({ vehicle, order }: VehicleHeaderProps) {
  const router = useAppRouter();
  const { labelOf } = useLeadOptions();
  const cover = coverOf(vehicle);
  const at = order.indexOf(vehicle.id);
  const move = (step: number) => {
    const id = order[at + step];
    if (id) router.push(`${ROUTES.INVENTORY}/${id}`);
  };

  return (
    <div className="flex flex-wrap items-center gap-4">
      <span className="bg-page rounded-card relative flex h-18 w-24 shrink-0 items-center justify-center overflow-hidden">
        {cover ? (
          <Image src={cover} alt="" fill className="object-contain p-1.5" />
        ) : (
          <Car size={24} className="text-muted" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-title font-bold">{vehicleName(vehicle)}</h1>
          {vehicle.website_url && (
            <a
              href={vehicle.website_url}
              target="_blank"
              rel="noreferrer"
              className="bg-tint text-primary flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium"
            >
              <Globe size={13} />
              {INVENTORY_TEXT.WEBSITE}
              <SquareArrowOutUpRight size={12} />
            </a>
          )}
        </div>
        <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
          <CopyValue label={INVENTORY_TEXT.STOCK} value={vehicle.stock_number} />
          <span className="text-muted">·</span>
          <span>
            <CopyValue label={INVENTORY_TEXT.VIN} value={vehicle.vin} />
          </span>
          {/* The colour with its name, so a white swatch never looks like an empty box */}
          {vehicle.exterior_colour && (
            <>
              <span className="text-line">|</span>
              <span title={INVENTORY_TEXT.COLOR} className="flex items-center gap-1">
                {COLOR_SWATCHES[vehicle.exterior_colour] && (
                  <span
                    className={cn(
                      'border-line size-3 rounded-full border',
                      COLOR_SWATCHES[vehicle.exterior_colour],
                    )}
                  />
                )}
                {vehicle.exterior_colour}
              </span>
            </>
          )}
        </p>
        <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
          <Badge tone={VEHICLE_STATUS_TONES[vehicle.availability]}>
            {labelOf('availability', vehicle.availability)}
          </Badge>
          {vehicle.sub_status && <Badge tone="neutral">{vehicle.sub_status}</Badge>}
          <span className="text-muted">
            {INVENTORY_TEXT.UPDATED} {formatDateTime(vehicle.updated_at)}
          </span>
        </p>
      </div>
      <VehicleStats vehicle={vehicle} />
      <div className="flex items-center gap-1">
        {order.length > 0 && (
          <>
            <IconButton
              icon={ChevronLeft}
              label={INVENTORY_TEXT.PREVIOUS}
              disabled={at <= 0}
              onClick={() => move(-1)}
            />
            <IconButton
              icon={ChevronRight}
              label={INVENTORY_TEXT.NEXT}
              disabled={at < 0 || at >= order.length - 1}
              onClick={() => move(1)}
            />
          </>
        )}
      </div>
    </div>
  );
}
