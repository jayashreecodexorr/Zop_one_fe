import { Target } from 'lucide-react';
import Link from 'next/link';
import { leadPath } from '@/shared/constants/routes.constants';
import { formatCurrency } from '@/shared/utils/format-currency';
import type { LeadLinkCardProps } from '../team-chat.types';

/** A lead shared in a message; a click opens the lead. */
export function LeadLinkCard({ lead }: LeadLinkCardProps) {
  return (
    <Link
      href={leadPath(lead.lead_id)}
      className="border-line hover:border-primary/40 mt-1.5 flex max-w-sm items-center gap-3 rounded-md border bg-white p-2.5 text-xs shadow-xs"
    >
      <span className="bg-tint text-primary flex size-8 items-center justify-center rounded-md">
        <Target size={16} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{lead.name}</span>
        <span className="text-muted">
          {lead.vehicle} · {lead.stage}
        </span>
      </span>
      {lead.amount !== null && <span className="font-semibold">{formatCurrency(lead.amount)}</span>}
    </Link>
  );
}
