'use client';

import {
  CalendarDays,
  Car,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clock,
  Copy,
  Globe,
  SquareArrowOutUpRight,
  Users,
} from 'lucide-react';
import Image from 'next/image';
import { useAppRouter } from '@/shared/hooks/use-app-router';
import { Badge } from '@/shared/components/ui/badge';
import { IconButton } from '@/shared/components/ui/icon-button';
import { ROUTES } from '@/shared/constants/routes.constants';
import { cn } from '@/shared/utils/cn';
import { formatDateTime } from '@/shared/utils/format-date';
import { notify } from '@/shared/utils/notify';
import { COLOR_SWATCHES, INVENTORY_TEXT, VEHICLE_STATUSES } from '../inventory.constants';
import type { FieldRow, VehicleHeaderProps, VehicleSectionProps } from '../inventory.types';
import { coverOf, vehicleName } from '../inventory.utils';
import { ReadyRing } from './ready-ring';

const STAT = 'flex min-w-20 flex-col items-center justify-center gap-1 px-3 py-2 text-xs';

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

/** Days, front-line readiness, leads, Carfax and inspection, as in ZOP. */
function VehicleStats({ vehicle }: VehicleSectionProps) {
  return (
    <dl
      aria-label={INVENTORY_TEXT.STATS}
      className="border-line rounded-card divide-line flex divide-x border"
    >
      <div className={STAT}>
        <CalendarDays size={16} className="text-muted" />
        <dd className="text-sm font-bold">{vehicle.days_in_stock}</dd>
        <dt className="text-muted">{INVENTORY_TEXT.DAYS_LABEL}</dt>
      </div>
      <div className={STAT}>
        <ReadyRing value={vehicle.readiness} />
        <dt className="text-muted">{INVENTORY_TEXT.FRONT_LINE}</dt>
      </div>
      <div className={STAT}>
        <Users size={16} className="text-muted" />
        <dd className="text-sm font-bold">{vehicle.lead_count}</dd>
        <dt className="text-muted">{INVENTORY_TEXT.LEADS}</dt>
      </div>
      <div className={STAT}>
        <dd>
          {vehicle.carfax_url ? (
            <a
              href={vehicle.carfax_url}
              target="_blank"
              rel="noreferrer"
              aria-label={INVENTORY_TEXT.CARFAX}
              className="flex size-7 items-center justify-center rounded-md bg-slate-900 text-sm font-bold text-white"
            >
              C
            </a>
          ) : (
            <span className="text-muted text-caption">{INVENTORY_TEXT.NO_CARFAX}</span>
          )}
        </dd>
        <dt className="text-muted">{INVENTORY_TEXT.CARFAX}</dt>
      </div>
      <div className={STAT}>
        <dd>
          {!vehicle.checks && <span className="text-muted">{INVENTORY_TEXT.NONE}</span>}
          {vehicle.checks?.is_inspected && <CircleCheck size={22} className="text-success" />}
          {vehicle.checks?.is_inspected === false && (
            <Clock size={22} className="text-warning" aria-label={INVENTORY_TEXT.PENDING} />
          )}
        </dd>
        <dt className="text-muted">{INVENTORY_TEXT.INSPECTION}</dt>
      </div>
    </dl>
  );
}

/** Photo, name, stock number, VIN, status and the numbers; ‹ › walk the list the user came from. */
export function VehicleHeader({ vehicle, order }: VehicleHeaderProps) {
  const router = useAppRouter();
  const look = VEHICLE_STATUSES[vehicle.availability];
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
          <Badge tone={look.tone}>{look.label}</Badge>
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
