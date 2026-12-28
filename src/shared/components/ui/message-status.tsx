import { Check, CheckCheck, CircleAlert, Clock } from 'lucide-react';
import { MESSAGE_STATUS_TEXT } from '../../constants/text.constants';
import type { MessageStatus } from '../../types/common.types';
import { cn } from '../../utils/cn';
import type { MessageStatusIconProps, StatusLook } from './message-status.types';

const ICONS = {
  sending: { icon: Clock, className: '' },
  sent: { icon: Check, className: '' },
  delivered: { icon: CheckCheck, className: '' },
  read: { icon: CheckCheck, className: 'text-primary' },
  failed: { icon: CircleAlert, className: 'text-danger' },
} as const satisfies Record<MessageStatus, StatusLook>;

/** Clock while sending, one tick sent, two delivered, two in colour read, red when not sent. */
export function MessageStatusIcon({ status }: MessageStatusIconProps) {
  const { icon: Icon, className } = ICONS[status];
  return (
    <Icon
      size={14}
      role="img"
      aria-label={MESSAGE_STATUS_TEXT[status]}
      className={cn('shrink-0', className)}
    />
  );
}
