'use client';

import { Car } from 'lucide-react';
import { useState } from 'react';
import { ButtonLink } from '@/shared/components/ui/button';
import { EmptyState, ErrorState } from '@/shared/components/ui/empty-state';
import { SplitSkeleton } from '@/shared/components/ui/skeletons';
import { editLeadPath } from '@/shared/constants/routes.constants';
import { useGetVehicleInterestsQuery } from '../vehicle-interest.api';
import { VEHICLE_INTEREST_TEXT } from '../vehicle-interest.constants';
import { InterestDetails } from './interest-details';
import { InterestVehicle } from './interest-vehicle';
import { PreferredVehicles } from './preferred-vehicles';
import { VehiclePicker } from './vehicle-picker';
import type { VehiclesTabProps } from './vehicle-interest-props.types';
import { WorksheetPanel } from './worksheet-panel';

const PANEL = 'rounded-card min-w-0';

/** The vehicles the customer wants: one shown at a time, with its worksheet on the right. */
export function VehiclesTab({ leadId }: VehiclesTabProps) {
  const { data: vehicles = [], isLoading, error, refetch } = useGetVehicleInterestsQuery(leadId);
  const [pickedId, setPickedId] = useState<string>();
  const vehicle = vehicles.find(({ id }) => id === pickedId) ?? vehicles[0];

  if (error) return <ErrorState message={error.message} onRetry={() => void refetch()} />;
  if (isLoading)
    return <SplitSkeleton hasPhoto className="lg:grid-cols-[minmax(0,58fr)_minmax(0,42fr)]" />;
  if (!vehicle) {
    return (
      <div className={`${PANEL} flex flex-1 flex-col items-center justify-center gap-6 px-3 py-3`}>
        <EmptyState
          icon={Car}
          title={VEHICLE_INTEREST_TEXT.EMPTY}
          hint={VEHICLE_INTEREST_TEXT.EMPTY_HINT}
          action={
            <ButtonLink href={editLeadPath(leadId)}>{VEHICLE_INTEREST_TEXT.ADD_VEHICLE}</ButtonLink>
          }
        />
        <div className="w-full max-w-md">
          <PreferredVehicles leadId={leadId} />
        </div>
      </div>
    );
  }

  return (
    <div className="grid flex-1 grid-cols-1 gap-3 lg:grid-cols-[minmax(0,58fr)_minmax(0,42fr)]">
      <section className={`${PANEL} @container flex flex-col px-3 py-3`}>
        <VehiclePicker
          leadId={leadId}
          vehicles={vehicles}
          value={vehicle.id}
          onChange={setPickedId}
        />
        <InterestVehicle key={vehicle.id} vehicle={vehicle} />
        <InterestDetails vehicle={vehicle} />
      </section>
      <aside className={`bg-panel ${PANEL} flex flex-col px-5 py-3`}>
        <WorksheetPanel vehicle={vehicle} />
      </aside>
    </div>
  );
}
