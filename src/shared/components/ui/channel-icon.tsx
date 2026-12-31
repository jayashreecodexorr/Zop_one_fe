import { Mail, MessageCircle, Phone } from 'lucide-react';
import { BRAND_PATHS } from '../../constants/brand-paths.constants';
import { CHANNEL_LABELS } from '../../constants/channels.constants';
import { CHANNEL_CLASSES } from '../../constants/colors.constants';
import { cn } from '../../utils/cn';
import type { ChannelIconProps } from './ui.types';

const LUCIDE_ICONS = { sms: MessageCircle, call: Phone, email: Mail } as const;

export function ChannelIcon({ channel, size = 18 }: ChannelIconProps) {
  const className = cn('shrink-0', CHANNEL_CLASSES[channel]);
  if (channel === 'sms' || channel === 'call' || channel === 'email') {
    const Icon = LUCIDE_ICONS[channel];
    return (
      <Icon size={size} className={className} role="img" aria-label={CHANNEL_LABELS[channel]} />
    );
  }
  return (
    <svg
      // Facebook is white on a black badge, so it needs room around it
      viewBox={channel === 'facebook' ? '-6 -6 36 36' : '0 0 24 24'}
      width={size}
      height={size}
      fill={channel === 'facebook' ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label={CHANNEL_LABELS[channel]}
      className={className}
    >
      <path d={BRAND_PATHS[channel]} />
    </svg>
  );
}
