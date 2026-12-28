import Link from 'next/link';
import { Badge } from '@/shared/components/ui/badge';
import { ROUTES } from '@/shared/constants/routes.constants';
import { INTEGRATION_STATUSES, INTEGRATIONS, slugOf } from '../integrations.constants';
import type { IntegrationCardProps } from '../integrations.types';
import { ConnectButton } from './connect-button';
import { IntegrationSwitch } from './integration-switch';
import { ProviderIcon } from './provider-icon';

/** One provider: Connect until it is connected, then its switch; the name opens its page. */
export function IntegrationCard({ integration }: IntegrationCardProps) {
  const { key, status, account } = integration;
  const { name, description, needs } = INTEGRATIONS[key];
  const look = INTEGRATION_STATUSES[status];
  const href = `${ROUTES.INTEGRATIONS}/${slugOf(key)}`;
  const isConnected = status === 'connected';

  return (
    <article className="border-line rounded-card shadow-card flex flex-col gap-3 border bg-white p-4">
      <header className="flex items-start gap-3">
        <span className="bg-page flex size-10 shrink-0 items-center justify-center rounded-md">
          <ProviderIcon provider={key} />
        </span>
        <span className="min-w-0 flex-1">
          <Link href={href} className="text-heading hover:text-primary block font-bold">
            {name}
          </Link>
          <Badge tone={look.tone}>{look.label}</Badge>
        </span>
      </header>
      <p className="text-muted flex-1 text-xs">{description}</p>
      <footer className="border-line flex items-center justify-between gap-3 border-t pt-3">
        <span className="text-muted min-w-0 truncate text-xs" title={account ?? needs}>
          {isConnected ? account : needs}
        </span>
        {isConnected ? (
          <IntegrationSwitch integration={integration} hasLabel />
        ) : (
          <ConnectButton integration={integration} isBackFromSignIn={false} size="sm" />
        )}
      </footer>
    </article>
  );
}
