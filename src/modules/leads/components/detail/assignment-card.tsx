import { ChevronDown, UserRound } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { Avatar } from '@/shared/components/ui/avatar';
import { Card } from '@/shared/components/ui/card';
import { PROFILE_TEXT } from '../../lead-profile.constants';
import { DETAIL_TEXT } from './lead-detail.constants';
import type { LeadSectionProps } from './lead-detail.types';
import { isOpenLead } from './lead-flow.constants';

const ReassignDialog = dynamic(() =>
  import('./reassign-dialog').then((file) => file.ReassignDialog),
);

/** The salesperson and the BDC agent of the lead, side by side; a click reassigns an open lead. */
export function AssignmentCard({ lead }: LeadSectionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const canReassign = isOpenLead(lead.status_code);
  const people = [
    { role: PROFILE_TEXT.SALES_REP, person: lead.owner },
    { role: PROFILE_TEXT.BDC, person: lead.bdc_agent },
  ];

  return (
    <Card padding="sm">
      <button
        type="button"
        aria-label={DETAIL_TEXT.CHANGE_ASSIGNED}
        disabled={!canReassign}
        onClick={() => setIsOpen(true)}
        className="flex w-full items-center gap-2 text-left disabled:cursor-default"
      >
        <UserRound size={16} className="text-muted shrink-0" />
        <span className="grid min-w-0 flex-1 grid-cols-2 gap-3">
          {people.map(({ role, person }) => (
            <span key={role} className="min-w-0">
              <span className="text-muted block text-caption">{role}</span>
              <span className="flex items-center gap-1.5 text-xs font-medium">
                {person ? (
                  <>
                    <Avatar name={person.name} size="xs" />
                    <span className="truncate">{person.name}</span>
                  </>
                ) : (
                  <span className="text-muted">{PROFILE_TEXT.NONE}</span>
                )}
              </span>
            </span>
          ))}
        </span>
        {canReassign && <ChevronDown size={14} className="text-muted shrink-0" />}
      </button>
      {isOpen && <ReassignDialog lead={lead} onClose={() => setIsOpen(false)} />}
    </Card>
  );
}
