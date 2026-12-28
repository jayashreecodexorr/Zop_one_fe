'use client';

import { useState } from 'react';
import { Badge } from '@/shared/components/ui/badge';
import { Tabs } from '@/shared/components/ui/tabs';
import { useApiBaseUrl } from '@/shared/hooks/use-api-base-url';
import { IntegrationSwitch } from '../../components/integration-switch';
import { ProviderIcon } from '../../components/provider-icon';
import { INTEGRATION_STATUSES, INTEGRATIONS } from '../../integrations.constants';
import type { IntegrationCardProps } from '../../integrations.types';
import { FORMS_PATH, WEBSITE_TABS, WEBSITE_TEXT } from '../website-forms.constants';
import type { CreatedSite, WebsiteFormsTab, WebsiteSite } from '../website-forms.types';
import { FormsActivityLog } from './forms-activity-log';
import { NewSiteBanner } from './new-site-banner';
import { WebsitesTable } from './websites-table';

const STEPS = [
  WEBSITE_TEXT.STEP_ADD,
  WEBSITE_TEXT.STEP_SEND,
  WEBSITE_TEXT.STEP_HOOK,
  WEBSITE_TEXT.STEP_LEADS,
];

/** Website forms: no sign-in; each website gets a key, and its server sends the forms. */
export function WebsiteFormsPanel({ integration }: IntegrationCardProps) {
  const { name, description } = INTEGRATIONS.website_forms;
  const look = INTEGRATION_STATUSES[integration.status];
  const [created, setCreated] = useState<CreatedSite>();
  const apiBase = useApiBaseUrl();
  const [tab, setTab] = useState<WebsiteFormsTab>('sites');
  const [logSite, setLogSite] = useState<WebsiteSite>();

  const viewLog = (site: WebsiteSite) => {
    setLogSite(site);
    setTab('activity');
  };

  return (
    <div className="flex flex-col gap-2">
      <section className="border-line rounded-card shadow-card border bg-white px-5 pt-5">
        <header className="flex items-start gap-3">
          <span className="bg-page flex size-11 shrink-0 items-center justify-center rounded-md">
            <ProviderIcon provider="website_forms" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="text-heading block font-bold">{name}</span>
            <Badge tone={look.tone}>{look.label}</Badge>
          </span>
          {integration.status === 'connected' && (
            <IntegrationSwitch integration={integration} hasLabel />
          )}
        </header>
        <p className="text-muted mt-3">{description}</p>
        <div className="border-line mt-3 border-t pt-3 text-xs">
          <p className="mb-1.5 font-semibold">{WEBSITE_TEXT.HOW}</p>
          <ol className="flex list-decimal flex-col gap-1 pl-4">
            {STEPS.map((step) => (
              <li key={step}>
                {step}
                {step === WEBSITE_TEXT.STEP_SEND && (
                  <code className="text-ink ml-1">
                    POST {apiBase}
                    {FORMS_PATH}
                  </code>
                )}
              </li>
            ))}
          </ol>
        </div>
        <div className="mt-3">
          <Tabs
            label={WEBSITE_TEXT.TABS}
            items={WEBSITE_TABS}
            value={tab}
            onChange={(next) => {
              setTab(next);
              setLogSite(undefined);
            }}
          />
        </div>
      </section>
      {tab === 'sites' && (
        <>
          {created && <NewSiteBanner site={created} onDone={() => setCreated(undefined)} />}
          <WebsitesTable onCreated={setCreated} onViewLog={viewLog} />
        </>
      )}
      {tab === 'activity' && (
        <FormsActivityLog site={logSite} onClearSite={() => setLogSite(undefined)} />
      )}
    </div>
  );
}
