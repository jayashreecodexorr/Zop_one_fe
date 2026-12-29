import { useEnterApp } from '@/modules/auth';
import { tokenRefreshed } from '@/services/token-refreshed';
import { useAppDispatch } from '@/store/hooks';
import { locationChanged } from '../workspace.slice';

/** Works in the account of the new token; nothing of the account before is kept. False when it did not open. */
export const useEnterAccount = (): ((accessToken: string) => Promise<boolean>) => {
  const dispatch = useAppDispatch();
  const enterApp = useEnterApp();

  return async (accessToken) => {
    dispatch(tokenRefreshed(accessToken));
    dispatch(locationChanged(null));
    return enterApp();
  };
};
