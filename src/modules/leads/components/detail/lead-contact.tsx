import { Mail, Phone } from 'lucide-react';
import { ChannelIcon } from '@/shared/components/ui/channel-icon';
import { contactLinks } from '@/shared/utils/contact-links';
import type { LeadSectionProps } from './lead-detail.types';

const CONTACT_LINK = 'flex items-center gap-1.5 hover:text-primary';

/** Phone, email and WhatsApp of the lead in one line. */
export function LeadContact({ lead }: LeadSectionProps) {
  const links = contactLinks(lead.phone, lead.email);
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs">
      <a href={links.call} className={CONTACT_LINK}>
        <Phone size={13} className="text-muted" />
        {lead.phone}
      </a>
      <a href={links.email} className={CONTACT_LINK}>
        <Mail size={13} className="text-muted" />
        {lead.email}
      </a>
      <a href={links.whatsapp} target="_blank" rel="noreferrer" className={CONTACT_LINK}>
        <ChannelIcon channel="whatsapp" size={14} />
      </a>
    </div>
  );
}
