import { useState } from 'react';
import { notify } from '@/shared/utils/notify';
import { useResendInviteMutation } from '../platform.api';
import { PLATFORM_TEXT } from '../platform.constants';
import { useViewDealership } from './use-view-dealership';
import type { TenantAction, TenantDialogState, TenantListItem } from '../platform.types';

/** Runs a menu action: opens the read-only CRM, the form or a confirm dialog, or resends the invite. */
export function useTenantAction() {
  const [dialog, setDialog] = useState<TenantDialogState>();
  const [resendInvite] = useResendInviteMutation();
  const { view } = useViewDealership();

  const resend = async (id: string) => {
    const { data, error } = await resendInvite(id);
    if (error) notify.error(error.message);
    else if (data.email_sent) notify.success(PLATFORM_TEXT.INVITE_SENT);
    else notify.warning(PLATFORM_TEXT.INVITE_NOT_SENT);
  };

  const run = (tenant: TenantListItem, action: TenantAction) => {
    const { id } = tenant;
    if (action === 'View details') void view(id);
    else if (action === 'Edit') setDialog({ type: 'form', id });
    else if (action === 'Resend invite') void resend(id);
    else setDialog({ type: 'confirm', tenant, action });
  };

  return {
    dialog,
    run,
    add: () => setDialog({ type: 'form', id: null }),
    close: () => setDialog(undefined),
  };
}
