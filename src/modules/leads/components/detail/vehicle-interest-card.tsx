import { Car, ChevronRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { coverOf, photoCountOf } from '@/modules/inventory';
import { Badge } from '@/shared/components/ui/badge';
import { Card } from '@/shared/components/ui/card';
import { editLeadPath } from '@/shared/constants/routes.constants';
import { cn } from '@/shared/utils/cn';
import { kmOrDash } from '@/shared/utils/display-value';
import { formatCurrency } from '@/shared/utils/format-currency';
import { DETAIL_TEXT } from './lead-detail.constants';
import type { VehicleInterestCardProps } from './lead-detail.types';

export function VehicleInterestCard({ leadId, vehicles, onOpenTab }: VehicleInterestCardProps) {
  return (
    <Card padding="sm">
      <header className="mb-1 flex items-center justify-between gap-3">
        <h2 className="text-subheading font-bold">
          {DETAIL_TEXT.VEHICLE_INTEREST} ({vehicles.length})
        </h2>
        <Link
          href={editLeadPath(leadId)}
          className="text-primary text-xs font-medium hover:underline"
        >
          {DETAIL_TEXT.ADD_VEHICLE}
        </Link>
      </header>
      <ul className="divide-line -mx-1.5 flex flex-col divide-y">
        {vehicles.map(({ name, is_primary: isPrimary, inventory, quotes_count: quotesCount }) => {
          const cover = inventory && coverOf(inventory);
          return (
            <li key={inventory?.id ?? name}>
              <button
                type="button"
                onClick={() => onOpenTab('vehicles')}
                className={cn(
                  'flex min-h-[clamp(38px,18dvh-86px,56px)] w-full items-center gap-2.5 px-1.5 text-left text-xs',
                  isPrimary ? 'rounded-md bg-white' : 'hover:bg-slate-50',
                )}
              >
                {/* The same frame as the inventory list: photo or car icon, photo count in the corner */}
                <span className="bg-page text-muted relative my-1 flex h-11 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md">
                  {cover ? (
                    <Image src={cover} alt="" width={64} height={44} className="object-contain" />
                  ) : (
                    <Car size={18} />
                  )}
                  {inventory && cover && (
                    <span className="absolute right-0.5 bottom-0.5 rounded bg-slate-900/70 px-1 text-micro font-semibold text-white">
                      {photoCountOf(inventory)}
                    </span>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 font-medium">
                    <span className="truncate">{name}</span>
                    {isPrimary && <Badge tone="success">{DETAIL_TEXT.PRIMARY}</Badge>}
                  </span>
                  <span className="text-muted block truncate">
                    {inventory
                      ? `${DETAIL_TEXT.STOCK}${inventory.stock_number} • ${kmOrDash(inventory.odometer_km)}`
                      : DETAIL_TEXT.NOT_IN_STOCK}
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  {inventory && (
                    <span className="block font-semibold">
                      {formatCurrency(inventory.advertised_price)}
                    </span>
                  )}
                  {quotesCount > 0 && (
                    <span className="block">
                      {DETAIL_TEXT.QUOTE} ({quotesCount})
                    </span>
                  )}
                </span>
                <ChevronRight size={14} className="text-muted shrink-0" />
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
