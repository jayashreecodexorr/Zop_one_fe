'use client';

import { Check, ExternalLink } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Dialog } from '@/shared/components/ui/dialog';
import { FormDialog } from '@/shared/components/ui/form';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { cn } from '@/shared/utils/cn';
import { notify } from '@/shared/utils/notify';
import {
  useConnectIntegrationMutation,
  useGetConnectOptionsQuery,
  useLazyGetConnectUrlQuery,
} from '../integrations.api';
import { INTEGRATIONS, INTEGRATIONS_TEXT, SIGN_IN } from '../integrations.constants';
import type { SignInDialogProps } from '../integrations.types';
import { ProviderIcon } from './provider-icon';

/** Back from the provider: the user picks the page, number or address; it turns on at once. */
function ChooseStep({ provider, onClose }: Omit<SignInDialogProps, 'step'>) {
  const { name } = INTEGRATIONS[provider];
  const { data: options, error: loadError } = useGetConnectOptionsQuery(provider);
  const [picked, setPicked] = useState('');
  const [connect, { isLoading, error }] = useConnectIntegrationMutation();
  const optionId = picked || (options?.length === 1 ? (options[0]?.id ?? '') : '');

  return (
    <FormDialog
      title={SIGN_IN[provider].chooseTitle}
      leading={<ProviderIcon provider={provider} />}
      submitLabel={INTEGRATIONS_TEXT.CONNECT}
      error={error ?? loadError}
      isBusy={isLoading}
      isDisabled={!optionId}
      onSubmit={(event) => {
        event.preventDefault();
        void connect({ key: provider, option_id: optionId }).then(({ data }) => {
          if (!data) return;
          notify.success(`${name} ${INTEGRATIONS_TEXT.CONNECTED}`);
          onClose();
        });
      }}
      onClose={onClose}
    >
      {!options && !loadError && <Skeleton className="h-24" />}
      {options?.length === 0 && <p className="text-muted">{INTEGRATIONS_TEXT.NO_OPTION}</p>}
      <div role="radiogroup" className="flex flex-col gap-1.5">
        {options?.map(({ id, name: optionName, detail }) => (
          <label
            key={id}
            className={cn(
              'flex cursor-pointer items-center gap-2.5 rounded-md border px-3 py-2',
              optionId === id ? 'border-primary bg-tint' : 'border-line hover:bg-slate-50',
            )}
          >
            <input
              type="radio"
              name="option"
              checked={optionId === id}
              onChange={() => setPicked(id)}
              className="accent-primary"
            />
            <span className="min-w-0">
              <span className="block font-semibold">{optionName}</span>
              <span className="text-muted block text-xs">{detail}</span>
            </span>
          </label>
        ))}
      </div>
    </FormDialog>
  );
}

/** Before signing in: what the CRM gets, then off to the provider's own page. */
function StartStep({ provider, onClose }: Omit<SignInDialogProps, 'step'>) {
  const { name, needs } = INTEGRATIONS[provider];
  const { signInLabel, access } = SIGN_IN[provider];
  const [getUrl, { isFetching }] = useLazyGetConnectUrlQuery();

  const signIn = async () => {
    const { data } = await getUrl(provider);
    if (data) window.location.assign(data.url);
  };

  return (
    <Dialog
      title={`${INTEGRATIONS_TEXT.CONNECT} ${name}`}
      leading={<ProviderIcon provider={provider} />}
      onClose={onClose}
    >
      <div className="flex flex-col gap-3 text-xs">
        <p>
          <span className="font-semibold">{INTEGRATIONS_TEXT.NEEDS}: </span>
          {needs}
        </p>
        <div>
          <p className="mb-1 font-semibold">{INTEGRATIONS_TEXT.ACCESS}</p>
          <ul className="flex flex-col gap-1">
            {access.map((item) => (
              <li key={item} className="flex items-center gap-1.5">
                <Check size={14} className="text-success shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-muted">{INTEGRATIONS_TEXT.SIGN_IN_NOTE}</p>
        <Button disabled={isFetching} onClick={() => void signIn()}>
          {signInLabel}
          <ExternalLink size={14} />
        </Button>
      </div>
    </Dialog>
  );
}

/** Closing drops ?connect=choose, so a reload does not open the choice again. */
export function SignInDialog({ provider, step, onClose }: SignInDialogProps) {
  const router = useRouter();
  const pathname = usePathname();
  const close = () => {
    if (step === 'choose') router.replace(pathname);
    onClose();
  };
  return step === 'start' ? (
    <StartStep provider={provider} onClose={close} />
  ) : (
    <ChooseStep provider={provider} onClose={close} />
  );
}
