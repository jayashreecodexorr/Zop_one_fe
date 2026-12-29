'use client';

import { TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { CardSkeleton, RowsSkeleton } from '@/shared/components/ui/skeletons';
import { Tabs } from '@/shared/components/ui/tabs';
import { useGetApiKeysQuery, useGetPartnerApiQuery } from '../partner-api.api';
import { PARTNER_TABS, PARTNER_TEXT } from '../partner-api.constants';
import type { CreatedApiKey, PartnerTab } from '../partner-api.types';
import { ActivityLog } from './activity-log';
import { ApiKeysTable } from './api-keys-table';
import { ApiOverview } from './api-overview';
import { ApiStats } from './api-stats';
import { IntegrationHeader } from './integration-header';
import { NewKeyBanner } from './new-key-banner';

/** The new key lives only here: Done, another tab or another page drops it for good. */
function KeysTab() {
  const [created, setCreated] = useState<CreatedApiKey>();
  return (
    <>
      <ApiStats />
      {created && <NewKeyBanner created={created} onDone={() => setCreated(undefined)} />}
      <ApiKeysTable onCreated={setCreated} />
    </>
  );
}

/** The DMS and partners tab: header with the switch, then API keys, API list and Activity log. */
export function PartnerApiTabs() {
  const [tab, setTab] = useState<PartnerTab>('keys');
  const { data: partner } = useGetPartnerApiQuery();
  const { data: keys = [] } = useGetApiKeysQuery();

  if (!partner) {
    return (
      <CardSkeleton>
        <RowsSkeleton rows={6} />
      </CardSkeleton>
    );
  }

  return (
    <>
      <section className="border-line rounded-card shadow-card border bg-white px-5 pt-4">
        <IntegrationHeader
          isEnabled={partner.is_enabled}
          isConnected={keys.some(({ status }) => status === 'active')}
        />
        <div className="mt-3">
          <Tabs label={PARTNER_TEXT.TABS} items={PARTNER_TABS} value={tab} onChange={setTab} />
        </div>
      </section>
      {!partner.is_enabled && (
        <p className="bg-warning-soft text-warning rounded-card flex items-center gap-2 px-4 py-2.5 text-xs font-medium">
          <TriangleAlert size={14} className="shrink-0" />
          {PARTNER_TEXT.OFF_BANNER}
        </p>
      )}
      {tab === 'keys' && <KeysTab />}
      {tab === 'apis' && <ApiOverview />}
      {tab === 'activity' && <ActivityLog />}
    </>
  );
}
