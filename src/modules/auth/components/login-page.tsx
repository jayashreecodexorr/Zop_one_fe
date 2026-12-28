'use client';

import { useSyncExternalStore } from 'react';
import { Form, FormError } from '@/shared/components/ui/form';
import { TextField } from '@/shared/components/ui/text-field';
import { ENV } from '@/shared/constants/env.constants';
import { ROUTES } from '@/shared/constants/routes.constants';
import { useForm } from '@/shared/hooks/use-form';
import { clearEndedMessage, readEndedMessage } from '@/shared/utils/session-ended';
import { email, required } from '@/shared/utils/validation';
import { useLoginMutation } from '../auth.api';
import { AUTH_TEXT, DEMO_INVITES } from '../auth.constants';
import type { LoginDto } from '../auth.types';
import { useEnterApp } from '../hooks/use-enter-app';
import { AuthLayout } from './auth-layout';
import { AuthLink } from './auth-link';
import { DemoAccountList } from './demo-account-list';

const EMPTY_FORM: LoginDto = { email: '', password: '' };

/** The message lives in this tab only and does not change while the page is open. */
const subscribeNever = () => () => undefined;

const inviteLink = (token: string): string =>
  `${ROUTES.ACCEPT_INVITE}?token=${encodeURIComponent(token)}`;

const DEMO_LINKS = [
  { token: DEMO_INVITES.newOwner, label: AUTH_TEXT.DEMO_NEW_OWNER },
  { token: DEMO_INVITES.superAdmin, label: AUTH_TEXT.DEMO_SUPER_ADMIN },
  { token: DEMO_INVITES.used, label: AUTH_TEXT.DEMO_USED },
  { token: DEMO_INVITES.expired, label: AUTH_TEXT.DEMO_EXPIRED },
] as const;

/** One login page for everyone; the account decides which panel opens. */
export function LoginPage() {
  const form = useForm(EMPTY_FORM, { email, password: required });
  const [login, { isLoading, error }] = useLoginMutation();
  const enterApp = useEnterApp();
  const endedMessage = useSyncExternalStore(subscribeNever, readEndedMessage, () => null);

  const handleSubmit = form.submit(async (values) => {
    const result = await login(values);
    if (result.error) return;
    clearEndedMessage();
    await enterApp();
  });

  const demoAccounts = ENV.USE_MOCK && (
    <>
      <div className="border-line rounded-xl border border-dashed bg-white p-3">
        <p className="text-muted pb-2 text-xs font-semibold">{AUTH_TEXT.DEMO}</p>
        <DemoAccountList />
      </div>
      <p className="text-muted mt-3 flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs">
        {AUTH_TEXT.DEMO_INVITES}
        {DEMO_LINKS.map(({ token, label }) => (
          <AuthLink key={token} href={inviteLink(token)}>
            {label}
          </AuthLink>
        ))}
      </p>
    </>
  );

  return (
    <AuthLayout title={AUTH_TEXT.LOGIN_TITLE} footer={demoAccounts}>
      <Form
        submitLabel={AUTH_TEXT.LOG_IN}
        error={error}
        isDisabled={isLoading}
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
