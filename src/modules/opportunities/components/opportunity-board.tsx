import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { useState } from 'react';
import { notify } from '@/shared/utils/notify';
import { useMoveStageMutation } from '../opportunities.api';
import { OPPORTUNITY_TEXT, STAGE_ORDER, STAGES } from '../opportunities.constants';
import type { OpportunityBoardProps, OpportunityStage } from '../opportunities.types';
import { BoardColumn } from './board-column';
import { OpportunityCardView } from './opportunity-card';

/** A drag starts after 5 px, so a plain click still opens the lead. */
const DRAG_DISTANCE = 5;

const stageOf = (id: string | number | undefined): OpportunityStage | undefined =>
  STAGE_ORDER.find((stage) => stage === id);

export function OpportunityBoard({ board, args, onOpenDialog }: OpportunityBoardProps) {
  const [moveStage] = useMoveStageMutation();
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: DRAG_DISTANCE } }),
  );
  const items = board?.items ?? [];
  const dragged = items.find(({ lead_id: leadId }) => leadId === draggedId);

  const handleDragStart = ({ active }: DragStartEvent) => setDraggedId(String(active.id));

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setDraggedId(null);
    const card = items.find(({ lead_id: leadId }) => leadId === active.id);
    const stage = stageOf(over?.id);
    if (!card || !stage || stage === card.stage) return;
    // An appointment needs a time, so this column books one first
    if (stage === 'appointment') {
      onOpenDialog({ kind: 'book', lead_id: card.lead_id });
      return;
    }
    void moveStage({ id: card.lead_id, stage, board: args }).then(({ error }) => {
      if (!error) notify.success(`${card.name}: ${OPPORTUNITY_TEXT.MOVED} ${STAGES[stage].label}`);
    });
  };

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setDraggedId(null)}
    >
      <div className="flex min-h-[60vh] flex-1 gap-2 overflow-x-auto pb-1 md:min-h-0">
        {STAGE_ORDER.map((stage) => (
          <BoardColumn
            key={stage}
            stage={stage}
            count={board?.stages.find((column) => column.stage === stage)?.count ?? 0}
            items={items.filter((card) => card.stage === stage)}
            isLoading={!board}
            onOpenDialog={onOpenDialog}
          />
        ))}
      </div>
      <DragOverlay>{dragged && <OpportunityCardView card={dragged} isOverlay />}</DragOverlay>
    </DndContext>
  );
}
