'use client';

import { useState } from 'react';
import { TileSkeleton } from '@/shared/components/ui/skeletons';
import { Tabs } from '@/shared/components/ui/tabs';
import { INTEGRATION_GROUPS, INTEGRATION_TABS, INTEGRATIONS_TEXT } from '../integrations.constants';
import type { IntegrationCardsProps, IntegrationTab } from '../integrations.types';
import { PartnerApiTabs } from '../partner-api';
import { IntegrationCard } from './integration-card';

/** /integrations: All, a tab per group, and DMS and partners with the API keys. */
export function IntegrationCards({ integrations }: IntegrationCardsProps) {
  const [tab, setTab] = useState<IntegrationTab>('all');
  const keys = INTEGRATION_GROUPS.flatMap((group) =>
    tab === 'all' || group.tab === tab ? group.keys : [],
  );

  return (
    <>
      <section className="border-line rounded-card shadow-card border bg-white px-5 pt-4">
        <h2 className="text-title font-bold">{INTEGRATIONS_TEXT.PROVIDERS}</h2>
        <p className="text-muted">{INTEGRATIONS_TEXT.SUBTITLE}</p>
        <div className="mt-3">
          <Tabs
            label={INTEGRATIONS_TEXT.TABS}
            items={INTEGRATION_TABS}
            value={tab}
            onChange={setTab}
          />
        </div>
      </section>
      {tab === 'partners' && <PartnerApiTabs />}
      {keys.length > 0 && (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {keys.map((key) => {
            const integration = integrations?.find((item) => item.key === key);
            return integration ? (
              <IntegrationCard key={key} integration={integration} />
            ) : (
              <TileSkeleton key={key} className="h-44" />
            );
          })}
        </div>
      )}
    </>
  );
}
