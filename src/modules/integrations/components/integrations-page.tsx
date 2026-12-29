'use client';

import { Breadcrumb } from '@/shared/components/layout/breadcrumb';
import { ErrorState } from '@/shared/components/ui/empty-state';
import { Page } from '@/shared/components/ui/page';
import { CardSkeleton, FormSkeleton } from '@/shared/components/ui/skeletons';
import { ROUTES } from '@/shared/constants/routes.constants';
import { useGetIntegrationsQuery } from '../integrations.api';
import { BACK_FROM_SIGN_IN, INTEGRATIONS, INTEGRATIONS_TEXT } from '../integrations.constants';
import type { IntegrationKey, IntegrationsPageProps } from '../integrations.types';
import { WebsiteFormsPanel } from '../website-forms';
import { IntegrationCards } from './integration-cards';
import { ProviderPanel } from './provider-panel';

/** partner_api has no page of its own: it is the DMS and partners tab. */
const KEYS = Object.keys(INTEGRATIONS).filter((key) => key !== 'partner_api');
const isKey = (value: string): value is IntegrationKey => KEYS.includes(value);

/** /integrations shows the cards; /integrations/<provider> one provider, full width. */
export function IntegrationsPage({ provider, connect }: IntegrationsPageProps) {
  const { data: integrations, error, refetch } = useGetIntegrationsQuery();
  const asked = provider?.replaceAll('-', '_') ?? '';
  const selected = isKey(asked) ? asked : null;
  const integration = integrations?.find(({ key }) => key === selected);

  if (error) return <ErrorState message={error.message} onRetry={() => void refetch()} />;
  if (!selected)
    return (
      <Page>
        <IntegrationCards integrations={integrations} />
      </Page>
    );

  return (
    <Page>
      <Breadcrumb
        parent={{ href: ROUTES.INTEGRATIONS, label: INTEGRATIONS_TEXT.PROVIDERS }}
        current={INTEGRATIONS[selected].name}
      />
      <section aria-label={INTEGRATIONS[selected].name}>
        {integration ? (
          selected === 'website_forms' ? (
            <WebsiteFormsPanel integration={integration} />
          ) : (
            <ProviderPanel
              key={integration.key}
              integration={integration}
              isBackFromSignIn={connect === BACK_FROM_SIGN_IN}
            />
          )
        ) : (
          <CardSkeleton>
            <FormSkeleton rows={4} />
          </CardSkeleton>
        )}
      </section>
    </Page>
  );
}
