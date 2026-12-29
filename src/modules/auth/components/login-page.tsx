'use client';

import { useState, useSyncExternalStore } from 'react';
import { Form, FormError } from '@/shared/components/ui/form';
import { TextField } from '@/shared/components/ui/text-field';
import { ENV } from '@/shared/constants/env.constants';
import { ROUTES } from '@/shared/constants/routes.constants';
import { COMMON_TEXT } from '@/shared/constants/text.constants';
import { useForm } from '@/shared/hooks/use-form';
import { clearEndedMessage, readEndedMessage } from '@/shared/utils/session-ended';
import { email, required } from '@/shared/utils/validation';
import { useLoginMutation } from '../auth.api';
import { AUTH_TEXT } from '../auth.constants';
import type { LoginDto } from '../auth.types';
import { useEnterApp } from '../hooks/use-enter-app';
import { AuthLayout } from './auth-layout';
import { AuthLink } from './auth-link';
import { DemoAccountList } from './demo-account-list';

const EMPTY_FORM: LoginDto = { email: '', password: '' };

/** The message lives in this tab only and does not change while the page is open. */
const subscribeNever = () => () => undefined;

/** One login page for everyone; the account decides which panel opens. */
export function LoginPage() {
  const form = useForm(EMPTY_FORM, { email, password: required });
  const [login, { error }] = useLoginMutation();
  // Stays on until the next page opens, so the button cannot be pressed twice
  const [isBusy, setIsBusy] = useState(false);
  const enterApp = useEnterApp();
  const endedMessage = useSyncExternalStore(subscribeNever, readEndedMessage, () => null);

  const handleSubmit = form.submit(async (values) => {
    setIsBusy(true);
    const result = await login(values);
    if (!result.error) {
      clearEndedMessage();
      if (await enterApp()) return;
    }
    setIsBusy(false);
  });

  return (
    <AuthLayout title={AUTH_TEXT.LOGIN_TITLE} footer={ENV.IS_STATIC && <DemoAccountList />}>
      <Form
        submitLabel={isBusy ? COMMON_TEXT.BUSY : AUTH_TEXT.LOG_IN}
        error={error}
        isDisabled={isBusy}
        onSubmit={handleSubmit}
      >
        {/* Why the last session ended: disabled, or another role */}
        {!error && <FormError message={endedMessage ?? undefined} />}
        <TextField
          label={AUTH_TEXT.EMAIL}
          type="email"
          autoComplete="username"
          {...form.field('email')}
        />
        <TextField
          label={AUTH_TEXT.PASSWORD}
          type="password"
          autoComplete="current-password"
          {...form.field('password')}
        />
        <p className="text-right">
          <AuthLink href={ROUTES.FORGOT_PASSWORD}>{AUTH_TEXT.FORGOT}</AuthLink>
        </p>
      </Form>
    </AuthLayout>
  );
}
