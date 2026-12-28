'use client';

import { Check, Plus } from 'lucide-react';
import { useAppRouter } from '@/shared/hooks/use-app-router';
import { useCan } from '@/modules/auth';
import { SwitcherMenu, SwitcherSection } from '@/shared/components/layout/switcher-menu';
import { Avatar } from '@/shared/components/ui/avatar';
import { ROUTES } from '@/shared/constants/routes.constants';
import { notify } from '@/shared/utils/notify';
import { useEnterAccount } from '../hooks/use-enter-account';
import {
  useGetAccountsQuery,
  useGetWorkspaceQuery,
  useSwitchAccountMutation,
} from '../workspace.api';
import { WORKSPACE_TEXT } from '../workspace.constants';
import type { AccountOptionProps, AccountSummary, AccountSwitcherProps } from '../workspace.types';

const OPTION =
  'flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-left hover:bg-slate-50 disabled:opacity-60';

const reauthPath = (email: string): string =>
  `${ROUTES.ADD_ACCOUNT}?reauth=1&email=${encodeURIComponent(email)}`;

function AccountOption({ account, isCurrent, isDisabled, note, onPick }: AccountOptionProps) {
  return (
    <button type="button" data-close disabled={isDisabled} onClick={onPick} className={OPTION}>
      <Avatar name={account.tenant_name} size="sm" />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{account.tenant_name}</span>
        <span className="text-muted block truncate text-[11px]">
          {note ? <span className="text-warning">{note}</span> : account.location_name}
        </span>
      </span>
      {isCurrent && <Check size={14} className="text-primary" />}
    </button>
  );
}

/**
 * Top of the sidebar: the dealership and its location. The owner also sees their linked accounts
 * (one click, no password) and Add account; a linked account never lists the one that linked it.
 */
export function AccountSwitcher({ user }: AccountSwitcherProps) {
  const router = useAppRouter();
  const enterAccount = useEnterAccount();
  const canLink = useCan('dealership.manage');
  const { data: workspace } = useGetWorkspaceQuery();
  const { data } = useGetAccountsQuery(undefined, { skip: !canLink });
  const [switchAccount, { isLoading }] = useSwitchAccountMutation();
  const current =
    data && [data.origin, ...data.links].find(({ user_id: userId }) => userId === user.id);

  const pick = async (account: AccountSummary) => {
    if (account.user_id === user.id) return;
    const { data: result, error } = await switchAccount({ user_id: account.user_id });
    if (result) {
      await enterAccount(result.access_token);
      notify.success(`${WORKSPACE_TEXT.SWITCHED} ${account.tenant_name}`);
    } else if (error && 'code' in error && error.code === 'LINK_REAUTH_REQUIRED') {
      router.push(reauthPath(account.email));
    } else {
      notify.error(error?.message);
    }
  };

  return (
    <SwitcherMenu
      label={WORKSPACE_TEXT.SWITCH}
      current={
        <>
          <Avatar name={current?.tenant_name ?? user.tenant?.name ?? ''} size="sm" />
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-[13px] font-semibold">
              {current?.tenant_name ?? user.tenant?.name}
            </span>
            <span className="text-muted block truncate text-[11px]">
              {current?.location_name ?? workspace?.locations[0]?.name}
            </span>
          </span>
        </>
      }
    >
      {canLink && data && (
        <>
          <SwitcherSection title={WORKSPACE_TEXT.ACCOUNTS}>
            <AccountOption
              account={data.origin}
              isCurrent={data.origin.user_id === user.id}
              isDisabled={isLoading}
              onPick={() => void pick(data.origin)}
            />
            {data.links.map((link) => (
              <AccountOption
                key={link.user_id}
                account={link}
                isCurrent={link.user_id === user.id}
                isDisabled={isLoading}
                note={
                  link.status === 'reauth_required' ? WORKSPACE_TEXT.PASSWORD_CHANGED : undefined
                }
                onPick={() =>
                  link.status === 'reauth_required'
                    ? router.push(reauthPath(link.email))
                    : void pick(link)
                }
              />
            ))}
          </SwitcherSection>
          <div className="border-line mt-1 border-t pt-1">
            <button
              type="button"
              data-close
              onClick={() => router.push(ROUTES.ADD_ACCOUNT)}
              className={`${OPTION} text-primary font-medium`}
            >
              <Plus size={14} />
              {WORKSPACE_TEXT.ADD_ACCOUNT}
            </button>
          </div>
        </>
      )}
    </SwitcherMenu>
  );
}
