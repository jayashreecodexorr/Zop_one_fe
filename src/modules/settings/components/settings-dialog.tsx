import { useState } from 'react';
import { Dialog } from '@/shared/components/ui/dialog';
import type { SettingsModal } from '@/shared/types/common.types';
import { useSettingsGroups } from '../hooks/use-settings-groups';
import { SETTINGS_HOME_TEXT } from '../settings-home.constants';
import type { SettingsDialogProps } from '../settings-home.types';
import { SettingsCards } from './settings-cards';
import { SettingsEditor } from './settings-editor';

/** The settings over another page. An editor takes the place of the cards, with a way back. */
export function SettingsDialog({ onClose }: SettingsDialogProps) {
  const groups = useSettingsGroups();
  const [modal, setModal] = useState<SettingsModal>();

  if (modal) {
    return <SettingsEditor modal={modal} onClose={onClose} onBack={() => setModal(undefined)} />;
  }
  return (
    <Dialog title={SETTINGS_HOME_TEXT.TITLE} size="2xl" onClose={onClose}>
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-0.5">
        <SettingsCards groups={groups} onOpen={setModal} />
      </div>
    </Dialog>
  );
}
