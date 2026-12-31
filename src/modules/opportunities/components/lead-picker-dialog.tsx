import { useState } from 'react';
import { useCan } from '@/modules/auth';
import { Dialog } from '@/shared/components/ui/dialog';
import { SearchInput } from '@/shared/components/ui/search-input';
import { RowsSkeleton } from '@/shared/components/ui/skeletons';
import { formatCurrency } from '@/shared/utils/format-currency';
import { useGetOpportunitiesQuery } from '../opportunities.api';
import { PICKER_TEXT } from '../opportunities.constants';
import type { LeadPickerDialogProps } from '../opportunities.types';
import { stageLabel } from '../opportunities.utils';
import { LeadActionDialog } from './lead-action-dialog';

const MAX_ROWS = 30;

/** Book Appointment and Mark as Sold without a lead page: pick the lead first. */
export function LeadPickerDialog({ kind, onClose }: LeadPickerDialogProps) {
  const canViewAll = useCan('leads.viewAll');
  const [search, setSearch] = useState('');
  const [leadId, setLeadId] = useState<string>();
  const { data: board } = useGetOpportunitiesQuery({ view: canViewAll ? 'all' : 'mine' });

  if (leadId) return <LeadActionDialog target={{ kind, lead_id: leadId }} onClose={onClose} />;

  const text = search.trim().toLowerCase();
  const cards = (board?.items ?? [])
    .filter((card) => (kind === 'sold' ? card.stage === 'numbers' : card.stage !== 'appointment'))
    .filter((card) => !text || `${card.name} ${card.vehicle}`.toLowerCase().includes(text))
    .slice(0, MAX_ROWS);

  return (
    <Dialog title={PICKER_TEXT[kind]} onClose={onClose}>
      <SearchInput
        label={PICKER_TEXT.SEARCH}
        placeholder={PICKER_TEXT.SEARCH}
        value={search}
        autoFocus
        onChange={(event) => setSearch(event.target.value)}
        className="mb-3 h-10 shrink-0"
      />
      <ul className="divide-line -mx-2 min-h-0 divide-y overflow-y-auto">
        {!board && <RowsSkeleton rows={6} />}
        {board && cards.length === 0 && (
          <li className="text-muted py-6 text-center">{PICKER_TEXT.NONE}</li>
        )}
        {cards.map((card) => (
          <li key={card.lead_id}>
            <button
              type="button"
              onClick={() => setLeadId(card.lead_id)}
              className="flex w-full items-center justify-between gap-3 rounded-md px-2 py-2 text-left hover:bg-slate-50"
            >
              <span>
                <span className="block font-medium">{card.name}</span>
                <span className="text-muted text-xs">{card.vehicle}</span>
              </span>
              <span className="text-muted text-xs">
                {card.quote_total === null
                  ? stageLabel(board, card.stage)
                  : formatCurrency(card.quote_total)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Dialog>
  );
}
