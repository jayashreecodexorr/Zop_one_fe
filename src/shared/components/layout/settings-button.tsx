import { Settings } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { LAYOUT_TEXT } from '../../constants/text.constants';
import { IconButton } from '../ui/icon-button';

const SettingsDialog = dynamic(() =>
  import('@/modules/settings').then((file) => file.SettingsDialog),
);

/** Opens the settings over a list, so the user does not leave it. */
export function SettingsButton() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <IconButton
        icon={Settings}
        label={LAYOUT_TEXT.SETTINGS}
        onClick={() => setIsOpen(true)}
        className="border-line size-8.5 rounded-md border"
      />
      {isOpen && <SettingsDialog onClose={() => setIsOpen(false)} />}
    </>
  );
}
