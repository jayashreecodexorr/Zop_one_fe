import { CircleCheck, CircleX, ClipboardCheck, ShieldAlert } from 'lucide-react';
import { Card } from '@/shared/components/ui/card';
import { cn } from '@/shared/utils/cn';
import { INVENTORY_TEXT } from '../inventory.constants';
import type { VehicleSectionProps } from '../inventory.types';
import { ReadyRing } from './ready-ring';
import { FieldList, yesNo } from './vehicle-general';

/** What ZOP says about accidents, liens and the title. */
export function VehicleDisclosures({ vehicle }: VehicleSectionProps) {
  const { disclosures } = vehicle;
  return (
    // Two columns, like the details of the General tab
    <Card title={INVENTORY_TEXT.DISCLOSURES} icon={ShieldAlert}>
      <div className="grid gap-x-8 md:grid-cols-2">
        <FieldList
          rows={[
            { label: INVENTORY_TEXT.ACCIDENT, value: yesNo(disclosures?.has_accident) },
            { label: INVENTORY_TEXT.LIEN, value: yesNo(disclosures?.has_lien) },
          ]}
        />
        <FieldList
          rows={[
            { label: INVENTORY_TEXT.BRAND, value: disclosures?.brand },
            { label: INVENTORY_TEXT.REBUILT, value: yesNo(disclosures?.is_rebuilt) },
          ]}
        />
      </div>
    </Card>
  );
}

/** Front-line readiness: photos, inspection, price and website. */
export function VehicleInspection({ vehicle }: VehicleSectionProps) {
  const { checks } = vehicle;
  if (!checks) {
    return (
      <Card title={INVENTORY_TEXT.READINESS} icon={ClipboardCheck}>
        <p className="text-muted text-sm">{INVENTORY_TEXT.NOT_SENT}</p>
      </Card>
    );
  }
  const steps = [
    { label: INVENTORY_TEXT.HAS_PHOTOS, isDone: checks.has_photos },
    { label: INVENTORY_TEXT.INSPECTED, isDone: checks.is_inspected },
    { label: INVENTORY_TEXT.HAS_PRICE, isDone: checks.has_price },
    { label: INVENTORY_TEXT.IS_LIVE, isDone: checks.is_live },
  ];
  return (
    <Card title={INVENTORY_TEXT.READINESS} icon={ClipboardCheck}>
      <div className="mb-3 flex items-center gap-2 text-sm">
        <ReadyRing value={vehicle.readiness} />
        <span className="font-medium">{INVENTORY_TEXT.FRONT_LINE}</span>
      </div>
      <ul className="grid gap-1.5 text-sm sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(({ label, isDone }) => (
          <li
            key={label}
            className={cn(
              'rounded-card flex items-center gap-1.5 px-2.5 py-2',
              isDone ? 'bg-success-soft text-success' : 'bg-warning-soft text-warning',
            )}
          >
            {isDone ? <CircleCheck size={15} /> : <CircleX size={15} />}
            {label}
          </li>
        ))}
      </ul>
    </Card>
  );
}
