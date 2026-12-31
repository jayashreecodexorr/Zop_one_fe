import { UserPlus } from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useState } from 'react';
import { useLeadOptions } from '@/modules/leads';
import { Button } from '@/shared/components/ui/button';
import { leadPath } from '@/shared/constants/routes.constants';
import { formatShort } from '@/shared/utils/format-date';
import { HOME_TEXT } from '../home.constants';
import type { UnassignedCardProps, UnassignedLead } from '../home.types';
import { HomeCard } from './home-card';

const AssignLeadDialog = dynamic(() =>
  import('@/modules/leads').then((file) => file.AssignLeadDialog),
);

export function UnassignedCard({ leads }: UnassignedCardProps) {
  const { labelOf } = useLeadOptions();
  const [assigning, setAssigning] = useState<UnassignedLead>();

  return (
    <HomeCard
      id="unassigned"
      title={`${HOME_TEXT.UNASSIGNED_TITLE}${leads ? ` (${leads.length})` : ''}`}
      icon={UserPlus}
      isLoading={!leads}
      isEmpty={leads?.length === 0}
      emptyText={HOME_TEXT.NO_UNASSIGNED}
    >
      <ul className="divide-line flex flex-col divide-y">
        {leads?.map((lead) => (
          <li key={lead.id} className="flex items-center gap-3 py-2">
            <Link href={leadPath(lead.id)} className="min-w-0 flex-1">
              <span className="block truncate font-medium">{lead.name}</span>
              <span className="text-muted block truncate text-xs">
                {[
                  labelOf('lead_source', lead.source_id),
                  lead.vehicle,
                  formatShort(lead.created_at),
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            </Link>
            <Button variant="outline" size="sm" onClick={() => setAssigning(lead)}>
              {HOME_TEXT.ASSIGN}
            </Button>
          </li>
        ))}
      </ul>
      {assigning && <AssignLeadDialog lead={assigning} onClose={() => setAssigning(undefined)} />}
    </HomeCard>
  );
}
