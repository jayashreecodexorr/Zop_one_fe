import { useEnterApp } from '@/modules/auth';
import { tokenRefreshed } from '@/services/token-refreshed';
import { useAppDispatch } from '@/store/hooks';
import { locationChanged } from '../workspace.slice';

/** Works in the account of the new token; nothing of the account before is kept. */
export const useEnterAccount = (): ((accessToken: string) => Promise<void>) => {
  const dispatch = useAppDispatch();
  const enterApp = useEnterApp();

  return async (accessToken) => {
    dispatch(tokenRefreshed(accessToken));
    dispatch(locationChanged(null));
    await enterApp();
  };
};
