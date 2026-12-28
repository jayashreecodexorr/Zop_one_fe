import { CarFront, Globe, Megaphone, PhoneCall, Search } from 'lucide-react';
import { ChannelIcon } from '@/shared/components/ui/channel-icon';
import type { ProviderIconProps } from '../integrations.types';

const ICONS = {
  partner_api: CarFront,
  website_forms: Globe,
  meta_lead_ads: Megaphone,
  google_ads: Search,
  twilio: PhoneCall,
} as const;

/** lucide-react has no brand logos: providers use plain icons, and messaging the inbox icons. */
export function ProviderIcon({ provider }: ProviderIconProps) {
  if (provider === 'whatsapp') return <ChannelIcon channel="whatsapp" size={20} />;
  if (provider === 'gmail') return <ChannelIcon channel="email" size={20} />;
  const Icon = ICONS[provider];
  return <Icon size={18} className="text-primary" />;
}
