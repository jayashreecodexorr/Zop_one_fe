'use client';

import { ArrowLeft, Car } from 'lucide-react';
import { useGetVehicleInterestsQuery } from '@/modules/vehicle-interest';
import { ButtonLink } from '@/shared/components/ui/button';
import { EmptyState, ErrorState } from '@/shared/components/ui/empty-state';
import { SplitSkeleton } from '@/shared/components/ui/skeletons';
import { leadPath } from '@/shared/constants/routes.constants';
import { QUOTE_TEXT as TEXT } from '../quote.constants';
import type { QuotePageProps } from '../quote.types';
import { QuoteWorkspace } from './quote-workspace';

/** The worksheet of a vehicle the lead wants: its price, products, trade-in and payments. */
export function QuotePage({ leadId, vehicleId, versionId }: QuotePageProps) {
  const { data: vehicles, error, refetch } = useGetVehicleInterestsQuery(leadId);
  if (error) return <ErrorState message={error.message} onRetry={() => void refetch()} />;
  if (!vehicles) return <SplitSkeleton className="p-2 lg:grid-cols-[3fr_2fr]" />;

  const vehicle =
    vehicles.find(({ id }) => id === vehicleId) ??
    vehicles.find(({ is_primary: isPrimary }) => isPrimary) ??
    vehicles[0];

  return vehicle ? (
    <QuoteWorkspace leadId={leadId} vehicles={vehicles} vehicle={vehicle} versionId={versionId} />
  ) : (
    <EmptyState
      icon={Car}
      title={TEXT.NO_VEHICLE}
      hint={TEXT.NO_VEHICLE_HINT}
      action={
        <ButtonLink href={leadPath(leadId)} variant="outline" size="sm">
          <ArrowLeft size={15} />
          {TEXT.OPEN_LEAD}
        </ButtonLink>
      }
    />
  );
}
