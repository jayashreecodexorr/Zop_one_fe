'use client';

import { useRouter } from 'next/navigation';
import { Page } from '@/shared/components/ui/page';
import { ROUTES } from '@/shared/constants/routes.constants';
import { useSettingsGroups } from '../hooks/use-settings-groups';
import type { SettingsPageProps } from '../settings-home.types';
import { SettingsCards } from './settings-cards';
import { SettingsEditor } from './settings-editor';

/** Every setting in cards, by what the user may open. The editors open over it (`?modal=`). */
export function SettingsPage({ modal }: SettingsPageProps) {
  const router = useRouter();
  const groups = useSettingsGroups();
  // Only an editor whose link the user can see
  const open = groups.flatMap(({ links }) => links).find((link) => link.modal === modal)?.modal;

  return (
    <Page>
      <SettingsCards groups={groups} />
      {open && (
        <SettingsEditor
          modal={open}
          onClose={() => router.replace(ROUTES.SETTINGS, { scroll: false })}
        />
      )}
    </Page>
  );
}
