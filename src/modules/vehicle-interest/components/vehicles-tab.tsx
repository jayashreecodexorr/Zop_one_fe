'use client';

import { Car } from 'lucide-react';
import { useState } from 'react';
import { ButtonLink } from '@/shared/components/ui/button';
import { EmptyState, ErrorState } from '@/shared/components/ui/empty-state';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { editLeadPath } from '@/shared/constants/routes.constants';
import { useGetVehicleInterestsQuery } from '../vehicle-interest.api';
import { VEHICLE_INTEREST_TEXT } from '../vehicle-interest.constants';
import { InterestDetails } from './interest-details';
import { InterestVehicle } from './interest-vehicle';
import { VehiclePicker } from './vehicle-picker';
import type { VehiclesTabProps } from './vehicle-interest-props.types';
import { WorksheetPanel } from './worksheet-panel';

const PANEL = 'border-line rounded-card shadow-card min-w-0 border bg-white';

/** The vehicles the customer wants: one shown at a time, with its worksheet on the right. */
export function VehiclesTab({ leadId }: VehiclesTabProps) {
  const { data: vehicles = [], isLoading, error, refetch } = useGetVehicleInterestsQuery(leadId);
  const [pickedId, setPickedId] = useState<string>();
  const vehicle = vehicles.find(({ id }) => id === pickedId) ?? vehicles[0];

  if (error) return <ErrorState message={error.message} onRetry={() => void refetch()} />;
  if (isLoading) return <Skeleton className="min-h-96 flex-1" />;
  if (!vehicle) {
    return (
      <div className={`${PANEL} flex flex-1 items-center justify-center`}>
        <EmptyState
          icon={Car}
          title={VEHICLE_INTEREST_TEXT.EMPTY}
          hint={VEHICLE_INTEREST_TEXT.EMPTY_HINT}
          action={
            <ButtonLink href={editLeadPath(leadId)}>{VEHICLE_INTEREST_TEXT.ADD_VEHICLE}</ButtonLink>
          }
        />
      </div>
    );
  }

  return (
    <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,62fr)_minmax(0,38fr)]">
      <section className={`${PANEL} @container flex flex-col px-4 py-2.5`}>
        <VehiclePicker
          leadId={leadId}
          vehicles={vehicles}
          value={vehicle.id}
          onChange={setPickedId}
        />
        <InterestVehicle key={vehicle.id} vehicle={vehicle} />
        <InterestDetails vehicle={vehicle} />
      </section>
      <aside className={`${PANEL} flex flex-col px-4 py-2.5`}>
        <WorksheetPanel vehicle={vehicle} />
      </aside>
    </div>
  );
}
