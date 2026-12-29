import Link from 'next/link';
import { useState } from 'react';
import { Avatar } from '@/shared/components/ui/avatar';
import { Badge } from '@/shared/components/ui/badge';
import { SearchInput } from '@/shared/components/ui/search-input';
import { leadPath } from '@/shared/constants/routes.constants';
import { formatAgo } from '@/shared/utils/format-date';
import { INVENTORY_TEXT, LEAD_STAGES } from '../inventory.constants';
import type { VehicleSectionProps } from '../inventory.types';

const stageOf = (stage: string): string => LEAD_STAGES[stage] ?? stage;

/** The leads that want this vehicle, searched here; only the list scrolls, a click opens the lead. */
export function VehicleLeads({ vehicle }: VehicleSectionProps) {
  const [search, setSearch] = useState('');

  if (vehicle.leads.length === 0) {
    return <p className="text-muted py-3 text-xs">{INVENTORY_TEXT.NO_INTERESTED}</p>;
  }

  const query = search.trim().toLowerCase();
  const leads = vehicle.leads.filter(({ name, journey_stage: stage, owner }) =>
    [name, stageOf(stage), owner?.name ?? ''].some((text) => text.toLowerCase().includes(query)),
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <SearchInput
        label={INVENTORY_TEXT.SEARCH_LEADS}
        placeholder={INVENTORY_TEXT.SEARCH_LEADS_PLACEHOLDER}
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className="h-9 w-full shrink-0"
      />
      {leads.length === 0 ? (
        <p className="text-muted py-3 text-center text-xs">{INVENTORY_TEXT.NO_LEAD_FOUND}</p>
      ) : (
        <ul className="divide-line min-h-0 flex-1 divide-y overflow-y-auto text-xs">
          {leads.map((lead) => (
            <li key={lead.id}>
              <Link
                href={leadPath(lead.id)}
                className="flex items-center gap-2.5 py-2 pr-1 hover:bg-slate-50"
              >
                <Avatar name={lead.name} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{lead.name}</span>
                  <span className="text-muted block truncate">
                    {lead.owner?.name ?? INVENTORY_TEXT.UNASSIGNED}
                    {lead.last_activity_at && ` · ${formatAgo(lead.last_activity_at)}`}
                  </span>
                </span>
                <Badge tone="primary">{stageOf(lead.journey_stage)}</Badge>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
