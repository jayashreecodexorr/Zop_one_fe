import { Archive, Plus } from 'lucide-react';
import Link from 'next/link';
import { LeadStatusBadge } from '@/modules/leads';
import { ButtonLink } from '@/shared/components/ui/button';
import { EmptyState } from '@/shared/components/ui/empty-state';
import { TableSkeleton } from '@/shared/components/ui/skeletons';
import { Table } from '@/shared/components/ui/table';
import { leadPath, newLeadPath } from '@/shared/constants/routes.constants';
import { formatDay } from '@/shared/utils/format-date';
import { useGetLostOpportunitiesQuery } from '../opportunities.api';
import { LOST_HEADERS, OPPORTUNITY_TEXT } from '../opportunities.constants';

const CELL = 'px-1.5 py-1.5';

/** Lost and junk leads; a customer who comes back starts a new lead. */
export function LostTable() {
  const { data } = useGetLostOpportunitiesQuery();
  if (!data) return <TableSkeleton headers={LOST_HEADERS} />;
  if (data.length === 0) return <EmptyState icon={Archive} title={OPPORTUNITY_TEXT.NO_LOST} />;

  return (
    <Table headers={LOST_HEADERS} sort={undefined} onSort={() => undefined}>
      {data.map((lead) => {
        return (
          <tr key={lead.lead_id} className="hover:bg-slate-50">
            <td className={`${CELL} pl-3 font-medium`}>
              <Link href={leadPath(lead.lead_id)} className="hover:underline">
                {lead.name}
              </Link>
            </td>
            <td className={CELL}>{lead.vehicle}</td>
            <td className={CELL}>
              <LeadStatusBadge status={lead.status_code} />
            </td>
            <td className={`${CELL} text-muted`}>{lead.reason ?? OPPORTUNITY_TEXT.NO_REASON}</td>
            <td className={CELL}>{formatDay(lead.lost_at)}</td>
            <td className={CELL}>{lead.owner?.name ?? OPPORTUNITY_TEXT.UNASSIGNED}</td>
            <td className={CELL}>
              <ButtonLink href={newLeadPath(lead.lead_id)} variant="outline" size="sm">
                <Plus size={14} />
                {OPPORTUNITY_TEXT.NEW_LEAD}
              </ButtonLink>
            </td>
          </tr>
        );
      })}
    </Table>
  );
}
