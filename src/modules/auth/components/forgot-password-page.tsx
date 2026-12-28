'use client';

import { useState } from 'react';
import { Form } from '@/shared/components/ui/form';
import { TextField } from '@/shared/components/ui/text-field';
import { ROUTES } from '@/shared/constants/routes.constants';
import { useForm } from '@/shared/hooks/use-form';
import { notify } from '@/shared/utils/notify';
import { email } from '@/shared/utils/validation';
import { useForgotPasswordMutation, useVerifyResetCodeMutation } from '../auth.api';
import { AUTH_TEXT } from '../auth.constants';
import type { SentCode } from '../auth.types';
import { expiresAtOf } from '../auth.utils';
import { AuthLayout } from './auth-layout';
import { AuthLink } from './auth-link';
import { CodeStep } from './code-step';
import { ResetPasswordForm } from './reset-password-form';

/** Three steps: the email, the code from the email, then the new password. */
export function ForgotPasswordPage() {
  const form = useForm({ email: '' }, { email });
  const [sent, setSent] = useState<SentCode>();
  const [otp, setOtp] = useState<string>();
  const [sendCode, { isLoading, error }] = useForgotPasswordMutation();
  const [verifyCode, verifying] = useVerifyResetCodeMutation();

  const send = async () => {
    const { data, error: sendError } = await sendCode({ email: form.values.email });
    if (!data) {
      if (sent) notify.error(sendError?.message);
      return;
    }
    setSent({ token: data.token, expires_at: expiresAtOf(data.expires_in) });
    verifying.reset();
    if (sent) notify.success(AUTH_TEXT.CODE_RESENT);
  };

  const verify = async (code: string) => {
    if (!sent) return;
    const { error: verifyError } = await verifyCode({ token: sent.token, otp: code });
    if (!verifyError) setOtp(code);
  };

  const footer = <AuthLink href={ROUTES.LOGIN}>{AUTH_TEXT.BACK_TO_LOGIN}</AuthLink>;

  if (sent && otp) {
    return (
      <AuthLayout
        title={AUTH_TEXT.SET_PASSWORD_TITLE}
        subtitle={`${AUTH_TEXT.NEW_PASSWORD_SUBTITLE} ${form.values.email}.`}
        footer={footer}
      >
        <ResetPasswordForm token={sent.token} otp={otp} onBack={() => setOtp(undefined)} />
      </AuthLayout>
    );
  }
  if (sent) {
    return (
      <AuthLayout title={AUTH_TEXT.FORGOT_TITLE} subtitle={AUTH_TEXT.CODE_SUBTITLE} footer={footer}>
        <CodeStep
          key={sent.token}
          expiresAt={sent.expires_at}
          submitLabel={AUTH_TEXT.VERIFY_CODE}
          error={verifying.error}
          isBusy={verifying.isLoading}
          isResending={isLoading}
          onVerify={(code) => void verify(code)}
          onResend={() => void send()}
        />
      </AuthLayout>
    );
  }
  return (
    <AuthLayout title={AUTH_TEXT.FORGOT_TITLE} subtitle={AUTH_TEXT.FORGOT_SUBTITLE} footer={footer}>
      <Form
        submitLabel={AUTH_TEXT.SEND_CODE}
        error={error}
        isDisabled={isLoading}
        onSubmit={form.submit(send)}
      >
        <TextField
          label={AUTH_TEXT.EMAIL}
          type="email"
          autoComplete="username"
          {...form.field('email')}
        />
      </Form>
    </AuthLayout>
  );
}
