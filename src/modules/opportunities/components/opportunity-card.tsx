import { useDraggable } from '@dnd-kit/core';
import { CalendarClock, Flame } from 'lucide-react';
import Link from 'next/link';
import { useAppRouter } from '@/shared/hooks/use-app-router';
import { memo } from 'react';
import { useCan } from '@/modules/auth';
import { useLeadOptions } from '@/modules/leads';
import { Avatar } from '@/shared/components/ui/avatar';
import { Badge } from '@/shared/components/ui/badge';
import { Button, ButtonLink } from '@/shared/components/ui/button';
import { leadPath, quotePath } from '@/shared/constants/routes.constants';
import { cn } from '@/shared/utils/cn';
import { formatCurrency } from '@/shared/utils/format-currency';
import { formatDateTime } from '@/shared/utils/format-date';
import { OPPORTUNITY_TEXT } from '../opportunities.constants';
import type { OpportunityCardViewProps } from '../opportunities.types';

/** The one line a salesperson needs: the appointment, the quote, or the next step. */
function CardStatus({ card, onOpenDialog }: OpportunityCardViewProps) {
  const canSell = useCan('leads.markSold');
  const { appointment, next_action: nextAction, quote_total: quoteTotal } = card;

  if (card.stage === 'appointment' && appointment) {
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="flex items-center gap-1 font-medium">
          <CalendarClock size={13} className="text-primary" />
          {appointment.purpose} {formatDateTime(appointment.starts_at)}
        </span>
        <Badge tone={appointment.is_confirmed ? 'success' : 'warning'}>
          {appointment.is_confirmed ? OPPORTUNITY_TEXT.CONFIRMED : OPPORTUNITY_TEXT.NOT_CONFIRMED}
        </Badge>
      </div>
    );
  }
  if (quoteTotal !== null) {
    return (
      <div className="flex items-center justify-between gap-2">
        <span>
          {OPPORTUNITY_TEXT.QUOTE_SENT}{' '}
          <span className="font-semibold">{formatCurrency(quoteTotal)}</span>
        </span>
        {canSell && onOpenDialog && (
          <Button
            size="sm"
            variant="outline"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation();
              onOpenDialog({ kind: 'sold', lead_id: card.lead_id });
            }}
          >
            {OPPORTUNITY_TEXT.MARK_SOLD}
          </Button>
        )}
      </div>
    );
  }
  const next = nextAction ? (
    <p className={cn('truncate', nextAction.is_overdue && 'text-danger font-medium')}>
      {OPPORTUNITY_TEXT.NEXT} {nextAction.title}
      {nextAction.is_overdue && ` · ${OPPORTUNITY_TEXT.OVERDUE}`}
    </p>
  ) : (
    <p className="text-danger font-medium">{OPPORTUNITY_TEXT.NO_NEXT_ACTION}</p>
  );
  // After the visit the numbers come next
  if (card.stage !== 'visit') return next;
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="min-w-0">{next}</span>
      <ButtonLink
        href={quotePath(card.lead_id)}
        size="sm"
        variant="outline"
        onPointerDown={(event) => event.stopPropagation()}
        onClick={(event) => event.stopPropagation()}
      >
        {OPPORTUNITY_TEXT.SEND_QUOTE}
      </ButtonLink>
    </div>
  );
}

export function OpportunityCardView({
  card,
  onOpenDialog,
  isOverlay = false,
}: OpportunityCardViewProps) {
  const { labelOf } = useLeadOptions();
  const { owner } = card;
  return (
    <div
      className={cn(
        'border-line flex flex-col gap-1.5 rounded-lg border bg-white p-2.5 text-xs',
        isOverlay ? 'rotate-1 shadow-lg' : 'hover:border-primary/40 shadow-xs',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <Link
          href={leadPath(card.lead_id)}
          onClick={(event) => event.stopPropagation()}
          className="truncate text-compact font-semibold hover:underline"
        >
          {card.name}
        </Link>
        {card.is_hot && (
          <Badge tone="danger" icon={Flame}>
            {OPPORTUNITY_TEXT.HOT}
          </Badge>
        )}
      </div>
      <p className="text-slate-700">
        {card.vehicle}
        {card.more_vehicles > 0 && <span className="text-muted"> +{card.more_vehicles}</span>}
      </p>
      <p className="text-muted">{labelOf('lead_source', card.source_id)}</p>
      <CardStatus card={card} onOpenDialog={onOpenDialog} />
      <div className="border-line text-muted flex items-center justify-between border-t pt-1.5">
        {owner ? (
          <span className="flex items-center gap-1.5 text-slate-700">
            <Avatar name={owner.name} size="xs" />
            {owner.name.split(' ')[0]}
          </span>
        ) : (
          <span className="text-warning font-medium">{OPPORTUNITY_TEXT.UNASSIGNED}</span>
        )}
        <span>
          {card.days_in_stage} {OPPORTUNITY_TEXT.DAYS_SHORT}
        </span>
      </div>
    </div>
  );
}

/** A card that can be dragged to another column; a click opens the lead. */
export const DraggableCard = memo(function DraggableCard({
  card,
  onOpenDialog,
}: OpportunityCardViewProps) {
  const router = useAppRouter();
  const { setNodeRef, attributes, listeners, isDragging } = useDraggable({ id: card.lead_id });
  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onClick={() => router.push(leadPath(card.lead_id))}
      className={cn('cursor-grab touch-none', isDragging && 'opacity-40')}
    >
      <OpportunityCardView card={card} onOpenDialog={onOpenDialog} />
    </div>
  );
});
