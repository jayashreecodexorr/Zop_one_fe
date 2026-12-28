import { useCan } from '@/modules/auth';
import { useGetAccountsQuery } from '../workspace.api';

/** True while the user works in a linked account, not the one they logged in with. */
export function useIsLinkedAccount(userId: string): boolean {
  const canLink = useCan('dealership.manage');
  const { data } = useGetAccountsQuery(undefined, { skip: !canLink });
  return data !== undefined && data.origin.user_id !== userId;
}
