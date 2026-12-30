'use client';

import { useState } from 'react';
import { FormDialog } from '@/shared/components/ui/form';
import { TextField } from '@/shared/components/ui/text-field';
import { notify } from '@/shared/utils/notify';
import { useConnectIntegrationMutation } from '../integrations.api';
import { INTEGRATIONS, INTEGRATIONS_TEXT } from '../integrations.constants';
import type { ConnectDialogProps } from '../integrations.types';

/** The real backend sends the user to the provider to sign in; the demo asks for the account. */
export function ConnectDialog({ integration, onClose }: ConnectDialogProps) {
  const { name } = INTEGRATIONS[integration.key];
  const [account, setAccount] = useState(integration.account ?? '');
  const [connect, { isLoading, error }] = useConnectIntegrationMutation();

  return (
    <FormDialog
      title={`${INTEGRATIONS_TEXT.CONNECT} ${name}`}
      submitLabel={INTEGRATIONS_TEXT.CONNECT}
      error={error}
      isBusy={isLoading}
      isDisabled={!account.trim()}
      onSubmit={(event) => {
        event.preventDefault();
        void connect({ key: integration.key, account: account.trim() }).then(({ data }) => {
          if (!data) return;
          notify.success(`${name} ${INTEGRATIONS_TEXT.CONNECTED}`);
          onClose();
        });
      }}
      onClose={onClose}
    >
      <TextField
        label={INTEGRATIONS_TEXT.ACCOUNT}
        placeholder={INTEGRATIONS_TEXT.ACCOUNT_HINT}
        value={account}
        onChange={({ target }) => setAccount(target.value)}
      />
    </FormDialog>
  );
}
