'use client';

import { Lock } from 'lucide-react';
import { useCan } from '@/modules/auth';
import { ImportWizard } from '@/modules/imports';
import { Card } from '@/shared/components/ui/card';
import { EmptyState } from '@/shared/components/ui/empty-state';
import { useAppRouter } from '@/shared/hooks/use-app-router';
import { Breadcrumb } from '@/shared/components/layout/breadcrumb';
import { Page } from '@/shared/components/ui/page';
import { ROUTES } from '@/shared/constants/routes.constants';
import { INVENTORY_TEXT } from '../inventory.constants';

/** /inventory/import: the same import wizard; closing it goes back to the inventory. */
export function InventoryImportPage() {
  const router = useAppRouter();
  const canImport = useCan('integrations.manage');
  return (
    <Page>
      <Breadcrumb
        parent={{ href: ROUTES.INVENTORY, label: INVENTORY_TEXT.INVENTORY }}
        current={INVENTORY_TEXT.IMPORT}
      />
      {canImport ? (
        <ImportWizard type="inventory" onClose={() => router.push(ROUTES.INVENTORY)} />
      ) : (
        <Card>
          <EmptyState icon={Lock} title={INVENTORY_TEXT.NO_IMPORT} />
        </Card>
      )}
    </Page>
  );
}
