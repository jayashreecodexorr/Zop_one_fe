import { Car, ExternalLink, Plus, Star, Trash2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { coverOf } from '@/modules/inventory';
import { Badge } from '@/shared/components/ui/badge';
import { Button, ButtonLink } from '@/shared/components/ui/button';
import { editLeadPath, ROUTES } from '@/shared/constants/routes.constants';
import { cn } from '@/shared/utils/cn';
import { kmOrDash } from '@/shared/utils/display-value';
import { formatCurrency } from '@/shared/utils/format-currency';
import { notify } from '@/shared/utils/notify';
import { useUpdateLeadMutation } from '../../leads.api';
import type { LeadVehicle } from '../../leads.types';
import { DETAIL_TEXT } from './lead-detail.constants';
import type { LeadSectionProps } from './lead-detail.types';

/** Every vehicle of the lead with its stock details; primary and remove send the whole list again. */
export function VehiclesTab({ lead }: LeadSectionProps) {
  const [updateLead, { isLoading }] = useUpdateLeadMutation();
  const canChange = lead.status_code !== 'sold';

  const save = (vehicles: LeadVehicle[], primaryId: string | undefined, done: string) => {
    const body = vehicles.flatMap(({ inventory }) =>
      inventory
        ? [{ inventory_vehicle_id: inventory.id, is_primary: inventory.id === primaryId }]
        : [],
    );
    void updateLead({ id: lead.id, body: { vehicles: body } }).then(({ error }) =>
      error ? notify.error(error.message) : notify.success(done),
    );
  };
  const primaryIdOf = (vehicles: LeadVehicle[]) =>
    vehicles.find(({ is_primary: isPrimary }) => isPrimary)?.inventory?.id ??
    vehicles[0]?.inventory?.id;

  return (
    <div className="flex h-full flex-col gap-2 overflow-y-auto p-2">
      <header className="flex items-center justify-between gap-2">
        <h2 className="text-subheading font-bold">
          {DETAIL_TEXT.VEHICLE_INTEREST} ({lead.vehicles.length})
        </h2>
        {canChange && (
          <ButtonLink href={editLeadPath(lead.id)} size="sm" variant="outline">
            <Plus size={14} />
            {DETAIL_TEXT.ADD_VEHICLE}
          </ButtonLink>
        )}
      </header>
      {lead.vehicles.length === 0 && (
        <p className="text-muted py-6 text-center text-xs">{DETAIL_TEXT.NO_VEHICLES}</p>
      )}
      <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {lead.vehicles.map((vehicle) => {
          const { name, is_primary: isPrimary, inventory, quotes_count: quotesCount } = vehicle;
          const cover = inventory && coverOf(inventory);
          const others = lead.vehicles.filter((item) => item !== vehicle);
          return (
            <li
              key={inventory?.id ?? name}
              className={cn(
                'flex flex-col overflow-hidden rounded-md border bg-white text-xs',
                isPrimary ? 'border-primary/40' : 'border-line',
              )}
            >
              <div className="bg-page text-muted relative flex h-32 items-center justify-center">
                {cover ? (
                  <Image src={cover} alt="" fill className="object-contain" />
                ) : (
                  <Car size={32} />
                )}
                {isPrimary && (
                  <span className="absolute top-1.5 left-1.5">
                    <Badge tone="success">{DETAIL_TEXT.PRIMARY}</Badge>
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col gap-1 p-2">
                <p className="truncate text-compact font-semibold">{name}</p>
                {inventory ? (
                  <>
                    <p className="text-muted">
                      {DETAIL_TEXT.STOCK}
                      {inventory.stock_number} • {kmOrDash(inventory.odometer_km)} •{' '}
                      {inventory.exterior_colour}
                    </p>
                    <p className="text-sm font-semibold">
                      {formatCurrency(inventory.advertised_price)}
                    </p>
                  </>
                ) : (
                  <p className="text-muted">{DETAIL_TEXT.NOT_IN_STOCK}</p>
                )}
                <p className="text-muted">
                  {DETAIL_TEXT.QUOTE} ({quotesCount})
                </p>
              </div>
              <footer className="border-line flex flex-wrap items-center gap-1 border-t p-1.5">
                {inventory && (
                  <Link
                    href={`${ROUTES.INVENTORY}/${inventory.id}`}
                    className="text-primary hover:bg-tint inline-flex h-7 items-center gap-1 rounded-md px-2 font-medium"
                  >
                    <ExternalLink size={13} />
                    {DETAIL_TEXT.VIEW_VEHICLE}
                  </Link>
                )}
                {canChange && !isPrimary && inventory && (
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={isLoading}
                    onClick={() => save(lead.vehicles, inventory.id, DETAIL_TEXT.PRIMARY_SAVED)}
                  >
                    <Star size={13} />
                    {DETAIL_TEXT.SET_PRIMARY}
                  </Button>
                )}
                {canChange && lead.vehicles.length > 1 && (
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={isLoading}
                    aria-label={`${DETAIL_TEXT.REMOVE_VEHICLE} ${name}`}
                    className="text-danger ml-auto"
                    onClick={() => save(others, primaryIdOf(others), DETAIL_TEXT.VEHICLE_REMOVED)}
                  >
                    <Trash2 size={13} />
                  </Button>
                )}
              </footer>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
