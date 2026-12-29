import { LAYOUT_TEXT } from '../../constants/text.constants';
import { Modal } from '../ui/modal';
import type { MobileDrawerProps } from './layout.types';
import { Sidebar } from './sidebar';

export function MobileDrawer({ panel, user, onClose }: MobileDrawerProps) {
  return (
    <Modal
      label={LAYOUT_TEXT.NAVIGATION}
      onClose={onClose}
      // The backdrop belongs to the dialog element, so a click on it has the dialog as target
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="m-0 h-dvh max-h-none w-sidebar backdrop:bg-slate-900/50"
    >
      <Sidebar panel={panel} user={user} onNavigate={onClose} />
    </Modal>
  );
}
