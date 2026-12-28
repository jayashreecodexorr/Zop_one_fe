import type { LucideIcon } from 'lucide-react';
import type { MessageStatus } from '../../types/common.types';

export interface MessageStatusIconProps {
  status: MessageStatus;
}

export interface StatusLook {
  icon: LucideIcon;
  className: string;
}
