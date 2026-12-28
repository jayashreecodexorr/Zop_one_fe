'use client';

import { useState } from 'react';
import { ActionMenu } from '@/shared/components/ui/action-menu';
import { Badge } from '@/shared/components/ui/badge';
import { Card } from '@/shared/components/ui/card';
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog';
import { formatDateTime } from '@/shared/utils/format-date';
import { notify } from '@/shared/utils/notify';
import { useDisconnectIntegrationMutation } from '../integrations.api';
import { INTEGRATION_STATUSES, INTEGRATIONS, INTEGRATIONS_TEXT } from '../integrations.constants';
import type { ProviderPanelProps } from '../integrations.types';
import { ConnectButton } from './connect-button';
import { IntegrationSwitch } from './integration-switch';
import { ProviderIcon } from './provider-icon';

const ACTIONS = [INTEGRATIONS_TEXT.DISCONNECT] as const;

/** A provider other than ZOP: Connect first; once connected, its switch and Disconnect. */
export function ProviderPanel({ integration, isBackFromSignIn }: ProviderPanelProps) {
  const { key, status, account, last_event_at: lastEventAt, error } = integration;
  const { name, description, needs } = INTEGRATIONS[key];
  const look = INTEGRATION_STATUSES[status];
  const isConnected = status === 'connected';
  const [isDisconnecting, setIsDisconnecting] = useState(false);
  const [disconnect, disconnecting] = useDisconnectIntegrationMutation();

  const confirmDisconnect = async () => {
    const { error: failed } = await disconnect(key);
    if (failed) return;
    notify.success(`${name} ${INTEGRATIONS_TEXT.DISCONNECTED}`);
    setIsDisconnecting(false);
  };

  return (
    <Card>
      <header className="flex items-start gap-3">
        <span className="bg-page flex size-11 shrink-0 items-center justify-center rounded-md">
          <ProviderIcon provider={key} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="text-heading block font-bold">{name}</span>
          <Badge tone={look.tone}>{look.label}</Badge>
        </span>
        {isConnected && (
          <>
            <IntegrationSwitch integration={integration} hasLabel />
            <ActionMenu
              label={INTEGRATIONS_TEXT.MORE}
              actions={ACTIONS}
              onSelect={() => setIsDisconnecting(true)}
            />
          </>
        )}
      </header>
      <p className="text-muted mt-3">{description}</p>
      {error && <p className="text-danger mt-2 text-xs">{error}</p>}
      {isConnected ? (
        <dl className="border-line mt-4 grid gap-3 border-t pt-4 sm:grid-cols-2">
          <div>
            <dt className="text-muted text-xs">{INTEGRATIONS_TEXT.ACCOUNT}</dt>
            <dd className="font-medium">{account}</dd>
          </div>
          <div>
            <dt className="text-muted text-xs">{INTEGRATIONS_TEXT.LAST_EVENT}</dt>
            <dd className="font-medium">
              {lastEventAt ? formatDateTime(lastEventAt) : INTEGRATIONS_TEXT.NONE}
            </dd>
          </div>
        </dl>
      ) : (
        <div className="border-line mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <p className="text-xs">
            <span className="font-semibold">{INTEGRATIONS_TEXT.NEEDS}: </span>
            {needs}
          </p>
          <ConnectButton integration={integration} isBackFromSignIn={isBackFromSignIn} />
        </div>
      )}
      {isDisconnecting && (
        <ConfirmDialog
          title={`${INTEGRATIONS_TEXT.DISCONNECT} ${name}?`}
          confirmLabel={INTEGRATIONS_TEXT.DISCONNECT}
          isDanger
          isLoading={disconnecting.isLoading}
          error={disconnecting.error?.message}
          onConfirm={() => void confirmDisconnect()}
          onClose={() => setIsDisconnecting(false)}
        >
          {INTEGRATIONS_TEXT.DISCONNECT_NOTE}
        </ConfirmDialog>
      )}
    </Card>
  );
}
