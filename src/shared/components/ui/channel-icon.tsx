import { Mail, MessageCircle, Phone } from 'lucide-react';
import { CHANNEL_LABELS } from '../../constants/channels.constants';
import { CHANNEL_CLASSES } from '../../constants/colors.constants';
import { cn } from '../../utils/cn';
import type { ChannelIconProps } from './ui.types';

const LUCIDE_ICONS = { sms: MessageCircle, call: Phone, email: Mail } as const;

/** lucide-react has no brand icons, so these outlines are drawn on its 24px grid. */
const BRAND_PATHS = {
  whatsapp:
    'M3 21l1.6-4.8A9 9 0 1 1 8 19.5L3 21ZM9 8c-.6 3.4 3.2 7.2 6.6 6.6l.4-1.6-2-1-1 1c-1-.4-1.6-1-2-2l1-1-1-2L9 8Z',
  instagram:
    'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5ZM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM17.5 6.5h.01',
  facebook: 'M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3Z',
} as const;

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
      // Instagram and Facebook are white on a colored badge, so they need room around them
      viewBox={channel === 'whatsapp' ? '0 0 24 24' : '-6 -6 36 36'}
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
