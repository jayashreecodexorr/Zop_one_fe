import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { useAppDispatch } from '@/store/hooks';
import { FOLLOW_UP_OPTIONS, LEAD_TABS } from '../leads.constants';
import { presetApplied } from '../leads.slice';

/** Applies the filter of a dashboard link, for example /leads?follow_up=overdue. */
export function useUrlPreset(): void {
  const params = useSearchParams();
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (params.size === 0) return;
    const tab = LEAD_TABS.find(({ value }) => value === params.get('tab'))?.value ?? 'all';
    const followUp = FOLLOW_UP_OPTIONS.find(
      ({ value }) => value === params.get('follow_up'),
    )?.value;
    const journey = params.get('journey') ?? undefined;
    const owner = params.get('owner') ?? undefined;
    const vehicleId = params.get('vehicle') ?? undefined;
    dispatch(
      presetApplied({
        tab,
        filters: {
          ...(followUp && { follow_up: [followUp] }),
          ...(owner && { assigned_to: [owner] }),
        },
        linkFilters: { journey, inventory_vehicle_id: vehicleId },
      }),
    );
  }, [params, dispatch]);
}
