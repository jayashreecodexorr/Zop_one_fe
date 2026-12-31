import { Trophy, X } from 'lucide-react';
import { ActionMenu } from '@/shared/components/ui/action-menu';
import { cn } from '@/shared/utils/cn';
import type { StageRowProps } from '../pipeline-editor.types';
import {
  PIPELINES_TEXT,
  STAGE_ACTIONS,
  STAGE_AUTO_RULES,
  STAGE_COLOURS,
  STAGE_TYPES,
} from '../pipelines.constants';

const TYPE_LOOK = {
  open: 'text-ink',
  won: 'text-success',
  lost: 'text-danger',
} as const;

/** One stage: its name, how it ends a lead and what ticks it. */
export function StageRow({ stage, canEdit, onEdit, onDelete }: StageRowProps) {
  const { name, colour, type, auto_rule: rule } = stage;
  const manual = type === 'lost' ? PIPELINES_TEXT.MANUAL_LOST : PIPELINES_TEXT.MANUAL;
  return (
    <>
      <span className={cn('size-2.5 shrink-0 rounded-full', STAGE_COLOURS[colour].dot)} />
      <span className="flex h-10 min-w-0 flex-1 items-center font-medium">
        <span className="truncate">{name}</span>
      </span>
      <span className={cn('flex w-20 shrink-0 items-center gap-1.5 text-compact', TYPE_LOOK[type])}>
        {type === 'won' && <Trophy size={14} />}
        {type === 'lost' && <X size={14} />}
        {STAGE_TYPES.find(({ value }) => value === type)?.label}
      </span>
      <span className="text-muted w-64 shrink-0 truncate text-compact max-md:hidden">
        {rule ? `${PIPELINES_TEXT.AUTO} · ${STAGE_AUTO_RULES[rule]}` : manual}
      </span>
      {canEdit && (
        <ActionMenu
          label={`${PIPELINES_TEXT.ACTIONS} ${name}`}
          actions={STAGE_ACTIONS}
          onSelect={(action) => (action === 'Edit' ? onEdit() : onDelete())}
        />
      )}
    </>
  );
}
