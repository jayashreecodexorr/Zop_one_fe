import { useState } from 'react';
import { Form } from '@/shared/components/ui/form';
import { ROUTES } from '@/shared/constants/routes.constants';
import { COMMON_TEXT } from '@/shared/constants/text.constants';
import { useAcceptInviteMutation } from '../auth.api';
import { AUTH_TEXT } from '../auth.constants';
import type { InviteWizardProps, NewPasswordValues } from '../auth.types';
import { AuthLayout } from './auth-layout';
import { AuthLink } from './auth-link';
import { InviteDone } from './invite-done';
import { InvitePasswordStep } from './invite-password-step';

/**
 * Set a password, done. The link came by email, so no code is asked. A person who already logs in
 * only confirms. Accepting logs the person in.
 */
export function InviteWizard({ token, invite }: InviteWizardProps) {
  const [isDone, setIsDone] = useState(false);
  const [acceptInvite, { isLoading, error }] = useAcceptInviteMutation();

  const accept = async (values?: NewPasswordValues) => {
    const passwords = values && {
      password: values.password,
      confirm_password: values.confirmation,
    };
    const result = await acceptInvite({ token, ...passwords });
    if (!result.error) setIsDone(true);
  };

  const backToLogin = <AuthLink href={ROUTES.LOGIN}>{AUTH_TEXT.BACK_TO_LOGIN}</AuthLink>;
  const joinTitle = invite.tenant_name
    ? `${AUTH_TEXT.JOIN} ${invite.tenant_name}`
    : AUTH_TEXT.JOIN_TEAM;

  if (isDone) {
    return (
      <AuthLayout title={AUTH_TEXT.DONE_TITLE}>
        <InviteDone invite={invite} />
      </AuthLayout>
    );
  }
  if (invite.has_account) {
    return (
      <AuthLayout
        title={joinTitle}
        subtitle={`${AUTH_TEXT.JOIN_SUBTITLE} ${invite.email}.`}
        footer={backToLogin}
      >
        <Form
          submitLabel={AUTH_TEXT.ACCEPT}
          busyLabel={isLoading ? COMMON_TEXT.BUSY : undefined}
          error={error}
          isDisabled={isLoading}
          onSubmit={(event) => {
            event.preventDefault();
            void accept();
          }}
        >
          {null}
        </Form>
      </AuthLayout>
    );
  }
  return (
    <AuthLayout
      title={AUTH_TEXT.SET_PASSWORD_TITLE}
      subtitle={`${AUTH_TEXT.SET_PASSWORD_SUBTITLE} ${invite.email}.`}
      footer={backToLogin}
    >
      <p className="mb-5 text-center text-sm font-semibold">{joinTitle}</p>
      <InvitePasswordStep error={error} isBusy={isLoading} onSubmit={accept} />
    </AuthLayout>
  );
}
