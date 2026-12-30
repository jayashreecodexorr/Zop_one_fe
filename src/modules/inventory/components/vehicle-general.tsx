import { BadgeDollarSign, CarFront } from 'lucide-react';
import { useLeadOptions } from '@/modules/leads';
import { Card } from '@/shared/components/ui/card';
import { kmOrDash } from '@/shared/utils/display-value';
import { formatCurrency } from '@/shared/utils/format-currency';
import { formatDay } from '@/shared/utils/format-date';
import { INVENTORY_TEXT } from '../inventory.constants';
import type { FieldListProps, VehicleSectionProps } from '../inventory.types';

/** Undefined when the DMS did not send it. */
export const yesNo = (value: boolean | undefined): string | undefined => {
  if (value === undefined) return undefined;
  return value ? INVENTORY_TEXT.YES : INVENTORY_TEXT.NO;
};

const textOf = (value: number | null | undefined): string | undefined => value?.toString();

/** Label on the left, value on the right, as in the ZOP form; read only. */
export function FieldList({ rows }: FieldListProps) {
  return (
    <dl className="divide-line divide-y text-sm">
      {rows.map(({ label, value }) => (
        <div key={label} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 py-1">
          <dt className="text-muted font-medium">{label}</dt>
          <dd className="truncate font-medium">{value || INVENTORY_TEXT.NONE}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Vehicle details in two columns, and pricing beside them. */
export function VehicleGeneral({ vehicle }: VehicleSectionProps) {
  const { spec, pricing } = vehicle;
  const { labelOf } = useLeadOptions();
  const left = [
    { label: INVENTORY_TEXT.VIN, value: vehicle.vin },
    { label: INVENTORY_TEXT.STOCK, value: vehicle.stock_number },
    { label: INVENTORY_TEXT.STATUS, value: labelOf('availability', vehicle.availability) },
    { label: INVENTORY_TEXT.SUB_STATUS, value: vehicle.sub_status },
    { label: INVENTORY_TEXT.VEHICLE_TYPE, value: spec?.vehicle_type },
    { label: INVENTORY_TEXT.YEAR, value: String(vehicle.year) },
    { label: INVENTORY_TEXT.MAKE, value: vehicle.make },
    { label: INVENTORY_TEXT.MODEL, value: vehicle.model },
    { label: INVENTORY_TEXT.TRIM, value: vehicle.trim },
    { label: INVENTORY_TEXT.EXTERIOR, value: vehicle.exterior_colour },
    { label: INVENTORY_TEXT.INTERIOR, value: spec?.interior_colour ?? vehicle.interior_colour },
  ];
  const right = [
    { label: INVENTORY_TEXT.STOCK_DATE, value: formatDay(`${vehicle.stocked_at}T12:00`) },
    { label: INVENTORY_TEXT.BODY, value: spec?.body_style ?? vehicle.body_style },
    { label: INVENTORY_TEXT.DOORS, value: textOf(spec?.doors) },
    {
      label: INVENTORY_TEXT.DISPLACEMENT,
      value: spec?.displacement ? `${spec.displacement} ${INVENTORY_TEXT.LITRES}` : undefined,
    },
    { label: INVENTORY_TEXT.CYLINDERS, value: textOf(spec?.cylinders) },
    { label: INVENTORY_TEXT.ENGINE, value: spec?.engine },
    { label: INVENTORY_TEXT.TRANSMISSION, value: spec?.transmission ?? vehicle.transmission },
    { label: INVENTORY_TEXT.DRIVETRAIN, value: spec?.drivetrain ?? vehicle.drivetrain },
    { label: INVENTORY_TEXT.PASSENGERS, value: textOf(spec?.seats ?? vehicle.seats) },
    { label: INVENTORY_TEXT.FUEL, value: spec?.fuel_type ?? vehicle.fuel_type },
    {
      label: INVENTORY_TEXT.ODOMETER,
      value: kmOrDash(vehicle.odometer_km),
    },
    { label: INVENTORY_TEXT.LOCATION, value: spec?.location },
  ];
  const money = [
    {
      label: INVENTORY_TEXT.SPECIAL_PRICE,
      value: pricing?.special_price ? formatCurrency(pricing.special_price) : undefined,
    },
    { label: INVENTORY_TEXT.HIDE_PRICE, value: yesNo(pricing?.is_price_hidden) },
    { label: INVENTORY_TEXT.FINANCING, value: yesNo(pricing?.has_financing) },
    { label: INVENTORY_TEXT.FINANCING_SPECIAL, value: yesNo(pricing?.has_financing_special) },
  ];

  return (
    <div className="grid items-start gap-2 lg:grid-cols-[2fr_1fr]">
      <Card title={INVENTORY_TEXT.DETAILS} icon={CarFront}>
        <div className="grid gap-x-8 md:grid-cols-2">
          <FieldList rows={left} />
          <FieldList rows={right} />
        </div>
      </Card>
      <Card title={INVENTORY_TEXT.PRICING} icon={BadgeDollarSign}>
        <p className="text-muted text-xs">{INVENTORY_TEXT.PRICE}</p>
        <p className="mb-2 text-2xl font-bold">{formatCurrency(vehicle.advertised_price)}</p>
        <FieldList rows={money} />
        <p className="text-muted mt-3 text-xs">{INVENTORY_TEXT.READ_ONLY}</p>
      </Card>
    </div>
  );
}
