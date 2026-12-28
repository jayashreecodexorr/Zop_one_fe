import { Eye } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEndViewSessionMutation } from '@/modules/auth';
import { baseApi } from '@/services/base-api';
import { useAppDispatch } from '@/store/hooks';
import { ROUTES } from '../../constants/routes.constants';
import { LAYOUT_TEXT } from '../../constants/text.constants';
import { notify } from '../../utils/notify';
import { Button } from '../ui/button';
import type { ReadOnlyBannerProps } from './layout.types';

/** Shown above the CRM while a super admin looks at a dealership; every switch is audited. */
export function ReadOnlyBanner({ tenantName }: ReadOnlyBannerProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [endView, { isLoading }] = useEndViewSessionMutation();

  const handleExit = async () => {
    const { error } = await endView();
    if (error) {
      notify.error(error.message);
      return;
    }
    // The dealership's data must not stay in the cache of the Master Panel
    dispatch(baseApi.util.resetApiState());
    router.replace(ROUTES.TENANTS);
  };

  return (
    <div
      role="status"
      className="bg-warning-soft text-warning flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2"
    >
      <Eye size={16} />
      <p className="flex-1">
        <strong>
          {LAYOUT_TEXT.READ_ONLY} {tenantName} {LAYOUT_TEXT.READ_ONLY_AS}.
        </strong>{' '}
        {LAYOUT_TEXT.READ_ONLY_HINT}
      </p>
      <Button size="sm" variant="outline" disabled={isLoading} onClick={() => void handleExit()}>
        {LAYOUT_TEXT.EXIT_VIEW}
      </Button>
    </div>
  );
}
