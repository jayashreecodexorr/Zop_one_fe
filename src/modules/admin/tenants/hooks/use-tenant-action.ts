import { useState } from 'react';
import { notify } from '@/shared/utils/notify';
import { useResendInviteMutation } from '../tenants.api';
import { TENANTS_TEXT } from '../tenants.constants';
import type { TenantAction, TenantDialogState, TenantListItem } from '../tenants.types';
import { useViewDealership } from './use-view-dealership';

/** Runs a row action: opens the CRM, the form or a confirm dialog, or resends the invite. */
export function useTenantAction() {
  const [dialog, setDialog] = useState<TenantDialogState>();
  const [resendInvite] = useResendInviteMutation();
  const { view, isLoading: isOpening } = useViewDealership();

  const resend = async (id: string) => {
    const { data, error } = await resendInvite(id);
    if (error) notify.error(error.message);
    else if (data.email_sent) notify.success(TENANTS_TEXT.INVITE_SENT);
    else notify.warning(TENANTS_TEXT.INVITE_NOT_SENT);
  };

  const run = (tenant: TenantListItem, action: TenantAction) => {
    const { id } = tenant;
    if (action === 'View in CRM') {
      if (!isOpening) void view(id);
    } else if (action === 'Edit') setDialog({ type: 'form', id });
    else if (action === 'Resend invite') void resend(id);
    else setDialog({ type: 'confirm', tenant, action });
  };

  return {
    dialog,
    isOpening,
    run,
    add: () => setDialog({ type: 'form', id: null }),
    close: () => setDialog(undefined),
  };
}
