import { useRouter } from 'next/navigation';
import { useStartViewSessionMutation } from '@/modules/auth';
import { baseApi } from '@/services/base-api';
import { ROUTES } from '@/shared/constants/routes.constants';
import { notify } from '@/shared/utils/notify';
import { useAppDispatch } from '@/store/hooks';

/**
 * Opens a dealership's CRM read-only. The backend starts (or reuses) an audited view session and
 * returns its token; the token lives in memory only, like every access token.
 */
export function useViewDealership() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [startView, { isLoading }] = useStartViewSessionMutation();

  const view = async (tenantId: string) => {
    const { error } = await startView({ dealer_id: tenantId });
    if (error) {
      notify.error(error.message);
      return;
    }
    // Master Panel data must not show inside the dealership's CRM
    dispatch(baseApi.util.resetApiState());
    router.replace(ROUTES.DASHBOARD);
  };

  return { view, isLoading };
}
