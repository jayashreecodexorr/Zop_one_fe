import { useRouter } from 'next/navigation';
import { baseApi } from '@/services/base-api';
import { notify } from '@/shared/utils/notify';
import { useAppDispatch } from '@/store/hooks';
import { homeOf, useLazyGetMeQuery } from '../auth.api';

/** After a login: super admins open the Admin Panel, all others the CRM. False when the user could not be read. */
export function useEnterApp(): () => Promise<boolean> {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [getMe] = useLazyGetMeQuery();

  return async () => {
    // Data of the user who was logged in before must not be shown to the new one
    dispatch(baseApi.util.resetApiState());
    const { data: me, error } = await getMe();
    if (me) router.replace(homeOf(me));
    else notify.error(error?.message);
    return Boolean(me);
  };
}
