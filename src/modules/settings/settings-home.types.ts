import type { LucideIcon } from 'lucide-react';
import type { PermissionNeed } from '@/modules/auth';
import type { SettingsModal } from '@/shared/types/common.types';

export interface SettingsLink {
  label: string;
  /** Null: not built yet, so it does not show. */
  href: string | null;
  permission?: PermissionNeed;
  /** The editor behind `href`; the settings dialog opens it in place. */
  modal?: SettingsModal;
}

export interface SettingsGroup {
  title: string;
  icon: LucideIcon;
  links: readonly SettingsLink[];
}

export interface SettingsPageProps {
  /** Of /settings?modal=. */
  modal: string | undefined;
}

export interface SettingsDialogProps {
  onClose: () => void;
}

export interface SettingsCardsProps {
  groups: readonly SettingsGroup[];
  /** Opens an editor in place; without it an editor is a link too. */
  onOpen?: ((modal: SettingsModal) => void) | undefined;
}

export interface SettingsCardProps extends Pick<SettingsCardsProps, 'onOpen'> {
  group: SettingsGroup;
}

export interface SettingsEditorProps extends SettingsDialogProps {
  modal: SettingsModal;
  onBack?: () => void;
}
