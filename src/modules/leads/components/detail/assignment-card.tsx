import { ChevronDown, UserRound } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { Avatar } from '@/shared/components/ui/avatar';
import { Card } from '@/shared/components/ui/card';
import { usePeople } from '../../hooks/use-people';
import { TEAM_TEXT } from '../../leads.constants';
import { DETAIL_TEXT } from './lead-detail.constants';
import type { LeadSectionProps } from './lead-detail.types';
import { isOpenLead } from './lead-flow.constants';

const ReassignDialog = dynamic(() =>
  import('./reassign-dialog').then((file) => file.ReassignDialog),
);

/** The salesperson, the BDC agents and the finance advisor, two in a row; a click changes them on an open lead. */
export function AssignmentCard({ lead }: LeadSectionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const canReassign = isOpenLead(lead.status_code);
  const { people: team } = usePeople();
  const advisor = team.find(({ id }) => id === lead.fields?.finance_advisor_id);
  const people = [
    ...(lead.owner ? [{ ...lead.owner, role: TEAM_TEXT.OWNER }] : []),
    ...lead.bdc.map((person) => ({ ...person, role: TEAM_TEXT.BDC_AGENT })),
    ...(advisor ? [{ ...advisor, role: TEAM_TEXT.FINANCE }] : []),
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
        <span className="grid min-w-0 flex-1 grid-cols-2 gap-x-3 gap-y-2">
          {!lead.owner && (
            <span className="text-xs font-medium">
              <span className="text-muted block text-caption font-normal">{TEAM_TEXT.OWNER}</span>
              {TEAM_TEXT.UNASSIGNED}
            </span>
          )}
          {people.map(({ id, name, role }) => (
            <span key={`${role}-${id}`} className="min-w-0">
              <span className="text-muted block truncate text-caption">{role}</span>
              <span className="flex items-center gap-1.5 text-xs font-medium">
                <Avatar name={name} size="xs" />
                <span className="truncate">{name}</span>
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
