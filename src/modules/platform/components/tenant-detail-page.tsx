'use client';

import { Pencil } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Breadcrumb } from '@/shared/components/layout/breadcrumb';
import { ActionMenu } from '@/shared/components/ui/action-menu';
import { Button } from '@/shared/components/ui/button';
import { ErrorState } from '@/shared/components/ui/empty-state';
import { Page } from '@/shared/components/ui/page';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { ROUTES } from '@/shared/constants/routes.constants';
import { useTenantAction } from '../hooks/use-tenant-action';
import { useGetTenantQuery } from '../platform.api';
import { ACTIONS_OF, PLATFORM_TEXT } from '../platform.constants';
import type { TenantPageProps } from '../platform.types';
import { TenantDialogs } from './tenant-dialogs';
import { TenantSummary } from './tenant-summary';

/** A dealership with its owner and location; both are changed in the edit form. */
export function TenantDetailPage({ id }: TenantPageProps) {
  const router = useRouter();
  const { data: tenant, error, refetch } = useGetTenantQuery(id);
  const { dialog, run, close } = useTenantAction();

  const breadcrumb = (
    <Breadcrumb
      parent={{ label: PLATFORM_TEXT.TITLE, href: ROUTES.TENANTS }}
      current={tenant?.name}
    />
  );

  if (!tenant) {
    return (
      <Page>
        {breadcrumb}
        {error ? (
          <ErrorState message={error.message} onRetry={() => void refetch()} />
        ) : (
          <Skeleton className="min-h-96" />
        )}
      </Page>
    );
  }

  const menuActions = ACTIONS_OF[tenant.status].filter(
    (action) => action !== 'View details' && action !== 'Edit',
  );

  return (
    <Page>
      {breadcrumb}
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => run(tenant, 'Edit')}>
          <Pencil size={15} />
          {PLATFORM_TEXT.EDIT}
        </Button>
        <ActionMenu
          label={`${PLATFORM_TEXT.ACTIONS} ${tenant.name}`}
          actions={menuActions}
          onSelect={(action) => run(tenant, action)}
          hasBorder
        />
      </div>
      <TenantSummary tenant={tenant} />
      <TenantDialogs
        dialog={dialog}
        onClose={close}
        onDeleted={() => router.replace(ROUTES.TENANTS)}
      />
    </Page>
  );
}
