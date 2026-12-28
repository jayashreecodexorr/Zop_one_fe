import type { OpportunityBoard, OpportunityStage } from './opportunities.types';

/** The board after moving one card: the card has its new stage and the column counts follow. */
export const movedCard = (
  board: OpportunityBoard,
  id: string,
  stage: OpportunityStage,
): OpportunityBoard => {
  const card = board.items.find(({ lead_id: leadId }) => leadId === id);
  if (!card || card.stage === stage) return board;
  const from = card.stage;
  card.stage = stage;
  card.days_in_stage = 0;
  for (const column of board.stages) {
    if (column.stage === from) column.count -= 1;
    if (column.stage === stage) column.count += 1;
  }
  return board;
};
