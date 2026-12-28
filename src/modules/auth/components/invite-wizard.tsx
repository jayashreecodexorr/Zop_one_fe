import { useEffect, useRef, useState } from 'react';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { Stepper } from '@/shared/components/ui/stepper';
import { ROUTES } from '@/shared/constants/routes.constants';
import { notify } from '@/shared/utils/notify';
import {
  useAcceptInviteMutation,
  useSendInviteCodeMutation,
  useVerifyInviteCodeMutation,
} from '../auth.api';
import { AUTH_TEXT, INVITE_STEPS } from '../auth.constants';
import type { InviteStep, InviteWizardProps, NewPasswordValues } from '../auth.types';
import { expiresAtOf } from '../auth.utils';
import { AuthLayout } from './auth-layout';
import { AuthLink } from './auth-link';
import { CodeStep } from './code-step';
import { InviteDone } from './invite-done';
import { InvitePasswordStep } from './invite-password-step';

/**
 * Verify the email with a code, set a password, done. A person who already logs in skips the
 * password. Accepting logs the person in.
 */
export function InviteWizard({ token, invite }: InviteWizardProps) {
  const [step, setStep] = useState<InviteStep>('verify');
  const [otp, setOtp] = useState('');
  const [expiresAt, setExpiresAt] = useState(0);
  const hasSent = useRef(false);
  const [sendCode, sending] = useSendInviteCodeMutation();
  const [verifyCode, verifying] = useVerifyInviteCodeMutation();
  const [acceptInvite, accepting] = useAcceptInviteMutation();
  const steps = INVITE_STEPS.filter(({ value }) => value !== 'password' || !invite.has_account);

  const send = async () => {
    const { data, error } = await sendCode({ token });
    if (!data) return notify.error(error?.message);
    setExpiresAt(expiresAtOf(data.expires_in));
    verifying.reset();
  };

  // The first code goes out when the page opens; later ones only on request
  useEffect(() => {
    if (hasSent.current) return;
    hasSent.current = true;
    void send();
  });

  const accept = async (code: string, values?: NewPasswordValues) => {
    const passwords = values && {
      password: values.password,
      confirm_password: values.confirmation,
    };
    const { error } = await acceptInvite({ token, otp: code, ...passwords });
    if (!error) setStep('done');
  };

  const verify = async (code: string) => {
    const { error } = await verifyCode({ token, otp: code });
    if (error) return;
    setOtp(code);
    if (invite.has_account) await accept(code);
    else setStep('password');
  };

  const content = {
    verify: {
      title: AUTH_TEXT.VERIFY_TITLE,
      subtitle: `${AUTH_TEXT.VERIFY_SUBTITLE} ${invite.email}.`,
      body: !expiresAt ? (
        <Skeleton className="h-40" />
      ) : (
        <CodeStep
          key={expiresAt}
          expiresAt={expiresAt}
          submitLabel={invite.has_account ? AUTH_TEXT.JOIN : AUTH_TEXT.VERIFY_CODE}
          error={verifying.error ?? accepting.error}
          isBusy={verifying.isLoading || accepting.isLoading}
          isResending={sending.isLoading}
          onVerify={(code) => void verify(code)}
          onResend={() => void send()}
        />
      ),
    },
    password: {
      title: AUTH_TEXT.SET_PASSWORD_TITLE,
      subtitle: `${AUTH_TEXT.SET_PASSWORD_SUBTITLE} ${invite.email}.`,
      body: (
        <InvitePasswordStep
          error={accepting.error}
          isBusy={accepting.isLoading}
          onSubmit={(values) => accept(otp, values)}
        />
      ),
    },
    done: {
      title: AUTH_TEXT.DONE_TITLE,
      subtitle: undefined,
      body: <InviteDone invite={invite} />,
    },
  }[step];

  return (
    <AuthLayout
      title={content.title}
      subtitle={content.subtitle}
      footer={step !== 'done' && <AuthLink href={ROUTES.LOGIN}>{AUTH_TEXT.BACK_TO_LOGIN}</AuthLink>}
    >
      <p className="mb-2 text-center text-sm font-semibold">
        {invite.tenant_name ? `${AUTH_TEXT.JOIN} ${invite.tenant_name}` : AUTH_TEXT.JOIN_TEAM}
      </p>
      <div className="mb-5">
        <Stepper steps={steps} current={step} />
      </div>
      {content.body}
    </AuthLayout>
  );
}
