'use client';

import { useCan } from '@/modules/auth';
import { Breadcrumb } from '@/shared/components/layout/breadcrumb';
import { Page } from '@/shared/components/ui/page';
import { ROUTES } from '@/shared/constants/routes.constants';
import { SETTINGS_TEXT } from '../settings.constants';
import { ProfileSection } from './profile-section';

export function DealershipProfilePage() {
  const canOpen = useCan('dealership.manage');
  return (
    <Page>
      <Breadcrumb
        parent={{ label: SETTINGS_TEXT.TITLE, href: ROUTES.SETTINGS }}
        current={SETTINGS_TEXT.PROFILE_TITLE}
      />
      {canOpen ? <ProfileSection /> : <p className="text-muted p-3">{SETTINGS_TEXT.NO_ACCESS}</p>}
    </Page>
  );
}
