'use client';

import { useSearchParams } from 'next/navigation';
import { FormError } from '@/shared/components/ui/form';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { ROUTES } from '@/shared/constants/routes.constants';
import { useGetInviteQuery } from '../auth.api';
import { AUTH_TEXT } from '../auth.constants';
import { AuthLayout } from './auth-layout';
import { AuthLink } from './auth-link';
import { InviteWizard } from './invite-wizard';

/** Opened from the invite email; a used or expired link says so. */
export function AcceptInvitePage() {
  const token = useSearchParams().get('token') ?? '';
  const { data: invite, error } = useGetInviteQuery(token, { skip: !token });
  const backToLogin = <AuthLink href={ROUTES.LOGIN}>{AUTH_TEXT.BACK_TO_LOGIN}</AuthLink>;

  if (!token || error) {
    const isUsed = error && 'code' in error && error.code === 'INVITE_USED';
    return (
      <AuthLayout
        title={isUsed ? AUTH_TEXT.INVITE_USED_TITLE : AUTH_TEXT.INVITE_EXPIRED_TITLE}
        subtitle={isUsed || !token ? undefined : AUTH_TEXT.INVITE_EXPIRED_TEXT}
        footer={backToLogin}
      >
        <FormError message={error?.message ?? AUTH_TEXT.NO_TOKEN} />
      </AuthLayout>
    );
  }
  if (!invite) {
    return (
      <AuthLayout title={AUTH_TEXT.INVITE_TITLE}>
        <Skeleton className="h-40" />
      </AuthLayout>
    );
  }
  return <InviteWizard token={token} invite={invite} />;
}
