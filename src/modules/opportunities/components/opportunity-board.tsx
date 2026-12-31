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
import { LOADING_STAGES, OPPORTUNITY_TEXT } from '../opportunities.constants';
import type { OpportunityBoardProps } from '../opportunities.types';
import { BoardColumn } from './board-column';
import { OpportunityCardView } from './opportunity-card';

/** A drag starts after 5 px, so a plain click still opens the lead. */
const DRAG_DISTANCE = 5;

export function OpportunityBoard({ board, args, onOpenDialog }: OpportunityBoardProps) {
  const [moveStage] = useMoveStageMutation();
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: DRAG_DISTANCE } }),
  );
  const items = board?.items ?? [];
  const columns = board?.stages ?? LOADING_STAGES;
  const dragged = items.find(({ lead_id: leadId }) => leadId === draggedId);

  const handleDragStart = ({ active }: DragStartEvent) => setDraggedId(String(active.id));

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setDraggedId(null);
    const card = items.find(({ lead_id: leadId }) => leadId === active.id);
    const column = columns.find(({ stage }) => stage === over?.id);
    if (!card || !column || column.stage === card.stage) return;
    const { stage, label } = column;
    // An appointment needs a time, so this column books one first
    if (stage === 'appointment') {
      onOpenDialog({ kind: 'book', lead_id: card.lead_id });
      return;
    }
    // A step is done when its work is saved, so only a step without work moves by hand
    if (!column.is_manual) {
      notify.warning(`${label} ${OPPORTUNITY_TEXT.BY_WORK}`);
      return;
    }
    void moveStage({ id: card.lead_id, stage, board: args }).then(({ error }) => {
      if (!error) notify.success(`${card.name}: ${OPPORTUNITY_TEXT.MOVED} ${label}`);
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
        {columns.map((column) => (
          <BoardColumn
            key={column.stage}
            column={column}
            items={items.filter((card) => card.stage === column.stage)}
            isLoading={!board}
            onOpenDialog={onOpenDialog}
          />
        ))}
      </div>
      <DragOverlay>{dragged && <OpportunityCardView card={dragged} isOverlay />}</DragOverlay>
    </DndContext>
  );
}
