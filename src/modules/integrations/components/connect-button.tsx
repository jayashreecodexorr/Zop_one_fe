'use client';

import { useState } from 'react';
import { Button, ButtonLink } from '@/shared/components/ui/button';
import { ROUTES } from '@/shared/constants/routes.constants';
import { INTEGRATIONS_TEXT, isSignIn, slugOf } from '../integrations.constants';
import type { ConnectButtonProps, ConnectStep } from '../integrations.types';
import { ConnectDialog } from './connect-dialog';
import { SignInDialog } from './sign-in-dialog';

/** Connect, or Reconnect after an error; sign-in providers open their two steps, Website forms its page. */
export function ConnectButton({ integration, isBackFromSignIn, size }: ConnectButtonProps) {
  const [step, setStep] = useState<ConnectStep | null>(isBackFromSignIn ? 'choose' : null);
  const { key, status } = integration;
  const close = () => setStep(null);

  if (key === 'website_forms')
    return (
      <ButtonLink href={`${ROUTES.INTEGRATIONS}/${slugOf(key)}`} size={size}>
        {INTEGRATIONS_TEXT.CONNECT}
      </ButtonLink>
    );

  return (
    <>
      <Button size={size} onClick={() => setStep('start')}>
        {status === 'error' ? INTEGRATIONS_TEXT.RECONNECT : INTEGRATIONS_TEXT.CONNECT}
      </Button>
      {step &&
        (isSignIn(key) ? (
          <SignInDialog provider={key} step={step} onClose={close} />
        ) : (
          <ConnectDialog integration={integration} onClose={close} />
        ))}
    </>
  );
}
