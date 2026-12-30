import { useState } from 'react';
import { useCan } from '@/modules/auth';
import { stageLabel, useGetOpportunitiesQuery } from '@/modules/opportunities';
import { SearchInput } from '@/shared/components/ui/search-input';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { CHAT_TEXT } from '../team-chat.constants';
import type { LeadPickerProps } from '../team-chat.types';

const MAX_ROWS = 20;

/** Open leads the user can see, to share one as a card. */
export function LeadPicker({ onPick }: LeadPickerProps) {
  const canViewAll = useCan('leads.viewAll');
  const { data: board } = useGetOpportunitiesQuery({ view: canViewAll ? 'all' : 'mine' });
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const cards = (board?.items ?? [])
    .filter(({ name, vehicle }) => `${name} ${vehicle}`.toLowerCase().includes(query))
    .slice(0, MAX_ROWS);

  return (
    <div
      role="menu"
      aria-label={CHAT_TEXT.LINK_LEAD}
      className="border-line flex max-h-72 w-72 flex-col gap-1 rounded-md border bg-white p-1"
    >
      <SearchInput
        label={CHAT_TEXT.SEARCH_LEADS}
        placeholder={CHAT_TEXT.SEARCH_LEADS}
        value={search}
        autoFocus
        onChange={({ target }) => setSearch(target.value)}
        className="h-8 w-full text-xs"
      />
      <div className="flex min-h-0 flex-col overflow-y-auto">
        {!board && <Skeleton className="m-1 h-16" />}
        {cards.map(({ lead_id: leadId, name, vehicle, stage, quote_total: quoteTotal }) => (
          <button
            key={leadId}
            type="button"
            role="menuitem"
            onClick={() =>
              onPick({
                lead_id: leadId,
                name,
                vehicle,
                stage: stageLabel(board, stage),
                amount: quoteTotal,
              })
            }
            className="rounded-md px-2 py-1.5 text-left text-xs hover:bg-slate-50"
          >
            <span className="block font-medium">{name}</span>
            <span className="text-muted">
              {vehicle} · {stageLabel(board, stage)}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
