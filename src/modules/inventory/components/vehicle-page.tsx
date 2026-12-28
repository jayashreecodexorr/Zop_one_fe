'use client';

import { CarFront } from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';
import { Breadcrumb } from '@/shared/components/layout/breadcrumb';
import { Card } from '@/shared/components/ui/card';
import { EmptyState } from '@/shared/components/ui/empty-state';
import { Page } from '@/shared/components/ui/page';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { Tabs } from '@/shared/components/ui/tabs';
import { ROUTES } from '@/shared/constants/routes.constants';
import { useGetVehicleQuery } from '../inventory.api';
import { INVENTORY_TEXT, VEHICLE_TABS } from '../inventory.constants';
import type { VehiclePageProps, VehicleTab } from '../inventory.types';
import { readVehicleOrder, subscribeNothing, vehicleName } from '../inventory.utils';
import { VehicleDisclosures, VehicleInspection } from './vehicle-checks';
import { VehicleGeneral } from './vehicle-general';
import { VehicleHeader } from './vehicle-header';
import { VehicleLeads } from './vehicle-leads';
import { VehiclePhotos } from './vehicle-photos';
import { VehicleTimeline } from './vehicle-timeline';

/** One vehicle on its own page, laid out as in ZOP DMS; nothing is edited here. */
export function VehiclePage({ id }: VehiclePageProps) {
  const [tab, setTab] = useState<VehicleTab>('general');
  const { data: vehicle, error } = useGetVehicleQuery(id);
  const savedOrder = useSyncExternalStore(subscribeNothing, readVehicleOrder, () => '');
  const breadcrumb = (
    <Breadcrumb
      parent={{ href: ROUTES.INVENTORY, label: INVENTORY_TEXT.INVENTORY }}
      current={vehicle && vehicleName(vehicle)}
    />
  );

  if (error) {
    return (
      <Page>
        {breadcrumb}
        <Card>
          <EmptyState icon={CarFront} title={INVENTORY_TEXT.NOT_FOUND} />
        </Card>
      </Page>
    );
  }
  if (!vehicle) {
    return (
      <Page>
        {breadcrumb}
        <Skeleton className="h-40" />
        <Skeleton className="h-96" />
      </Page>
    );
  }

  // On the Leads tab the page fits the screen and only the list scrolls
  return (
    <Page isFitted={tab === 'leads'}>
      {breadcrumb}
      <section className="border-line rounded-card shadow-card flex shrink-0 flex-col gap-3 border bg-white px-4 pt-3 [&_[role=group]]:border-b-0">
        <VehicleHeader vehicle={vehicle} order={savedOrder ? savedOrder.split(',') : []} />
        <Tabs
          label={INVENTORY_TEXT.TABS_LABEL}
          items={VEHICLE_TABS.map((item) =>
            item.value === 'leads' ? { ...item, count: vehicle.leads.length } : item,
          )}
          value={tab}
          onChange={setTab}
        />
      </section>
      {tab === 'general' && <VehicleGeneral vehicle={vehicle} />}
      {tab === 'disclosures' && <VehicleDisclosures vehicle={vehicle} />}
      {tab === 'media' && <VehiclePhotos vehicle={vehicle} />}
      {tab === 'inspection' && <VehicleInspection vehicle={vehicle} />}
      {tab === 'leads' && (
        <Card
          title={`${INVENTORY_TEXT.LEADS} (${vehicle.leads.length})`}
          className="flex min-h-0 flex-1 flex-col pt-3 [&>header]:mb-2"
        >
          <VehicleLeads vehicle={vehicle} />
        </Card>
      )}
      {tab === 'timeline' && (
        <Card title={INVENTORY_TEXT.TIMELINE}>
          <VehicleTimeline vehicle={vehicle} />
        </Card>
      )}
    </Page>
  );
}
