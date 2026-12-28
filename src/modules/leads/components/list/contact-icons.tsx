import { ChannelIcon } from '@/shared/components/ui/channel-icon';
import { contactLinks } from '@/shared/utils/contact-links';
import type { LeadItemProps } from './lead-list.types';

/** Only the channels on which the customer can be reached. */
export function ContactIcons({ lead }: LeadItemProps) {
  const links = contactLinks(lead.phone, lead.email);
  return (
    <span className="flex items-center">
      {lead.contact_channels.map((channel) => (
        <a
          key={channel}
          href={links[channel]}
          target={channel === 'whatsapp' ? '_blank' : undefined}
          rel="noreferrer"
          className="rounded-md p-1 hover:bg-slate-100"
        >
          <ChannelIcon channel={channel} size={16} />
        </a>
      ))}
    </span>
  );
}
