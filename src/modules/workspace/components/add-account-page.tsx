'use client';

import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AuthLayout } from '@/modules/auth';
import { Form } from '@/shared/components/ui/form';
import { TextField } from '@/shared/components/ui/text-field';
import { COMMON_TEXT } from '@/shared/constants/text.constants';
import { useForm } from '@/shared/hooks/use-form';
import { notify } from '@/shared/utils/notify';
import { email, required } from '@/shared/utils/validation';
import { useEnterAccount } from '../hooks/use-enter-account';
import { useLinkAccountMutation } from '../workspace.api';
import { WORKSPACE_TEXT } from '../workspace.constants';
import type { AddAccountPageProps, LinkAccountDto } from '../workspace.types';

/**
 * Signs in to another dealership login and saves the link, then works in it. Opened again with the
 * email filled in when the linked user changed their password.
 */
export function AddAccountPage({ initialEmail, isReauth }: AddAccountPageProps) {
  const router = useRouter();
  const enterAccount = useEnterAccount();
  const form = useForm<LinkAccountDto>(
    { email: initialEmail, password: '' },
    { email, password: required },
  );
  const [linkAccount, { error, isUninitialized }] = useLinkAccountMutation();
  // Stays on until the other account opens, so the button cannot be pressed twice
  const [isBusy, setIsBusy] = useState(false);
  const reauthError =
    isReauth && isUninitialized ? { message: WORKSPACE_TEXT.REAUTH_ERROR } : undefined;

  const handleSubmit = form.submit(async (values) => {
    setIsBusy(true);
    const { data } = await linkAccount(values);
    if (data && (await enterAccount(data.access_token))) {
      notify.success(WORKSPACE_TEXT.SWITCHED_ACCOUNT);
      return;
    }
    setIsBusy(false);
  });

  return (
    <AuthLayout
      title={isReauth ? WORKSPACE_TEXT.REAUTH_TITLE : WORKSPACE_TEXT.ADD_TITLE}
      subtitle={WORKSPACE_TEXT.ADD_SUBTITLE}
    >
      <button
        type="button"
        onClick={() => router.back()}
        className="text-muted hover:text-ink mb-3 flex items-center gap-1.5 text-sm font-medium"
      >
        <ArrowLeft size={16} />
        {WORKSPACE_TEXT.BACK}
      </button>
      <Form
        submitLabel={WORKSPACE_TEXT.SIGN_IN}
        busyLabel={isBusy ? COMMON_TEXT.BUSY : undefined}
        error={error ?? reauthError}
        isDisabled={isBusy}
        onSubmit={handleSubmit}
      >
        <TextField
          label={WORKSPACE_TEXT.EMAIL}
          type="email"
          autoComplete="off"
          readOnly={isReauth}
          {...form.field('email')}
        />
        <TextField
          label={WORKSPACE_TEXT.PASSWORD}
          type="password"
          autoComplete="new-password"
          {...form.field('password')}
        />
      </Form>
    </AuthLayout>
  );
}
