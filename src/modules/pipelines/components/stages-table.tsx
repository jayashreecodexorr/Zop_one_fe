import { Plus } from 'lucide-react';
import { useState } from 'react';
import { SortableRows } from '@/shared/components/ui/sortable-rows';
import type { StagesTableProps } from '../pipeline-editor.types';
import { PIPELINES_TEXT } from '../pipelines.constants';
import { newKey } from '../pipelines.utils';
import { StageForm } from './stage-form';
import { StageRow } from './stage-row';

const ADDING = 'adding';

/** The stages in order; a new lead starts at the first one. */
export function StagesTable({ stages, canEdit, onChange }: StagesTableProps) {
  /** Key of the stage in edit, or ADDING. */
  const [editing, setEditing] = useState<string>();
  /** What the other stages use already. */
  const takenBy = (key?: string) => {
    const others = stages.filter((stage) => stage.key !== key);
    return {
      takenNames: others.map(({ name }) => name),
      takenRules: others.flatMap(({ auto_rule: rule }) => rule ?? []),
    };
  };
  const close = () => setEditing(undefined);

  return (
    <div className="border-line rounded-xl border">
      <p className="text-muted border-line flex h-9 items-center gap-2 border-b bg-slate-50 px-2 text-xs font-medium">
        <span className="flex-1 pl-14">{PIPELINES_TEXT.STAGE}</span>
        <span className="w-20 shrink-0">{PIPELINES_TEXT.TYPE}</span>
        <span className="w-64 shrink-0 max-md:hidden">{PIPELINES_TEXT.TICKS_WHEN}</span>
        {canEdit && <span className="w-8 shrink-0" />}
      </p>
      <SortableRows
        label={PIPELINES_TEXT.STAGES}
        items={stages}
        idOf={({ key }) => key}
        nameOf={({ name }) => name}
        onReorder={canEdit ? onChange : undefined}
      >
        {(stage) =>
          editing === stage.key ? (
            <StageForm
              stage={stage}
              {...takenBy(stage.key)}
              onSave={(values) => {
                onChange(
                  stages.map((item) => (item.key === stage.key ? { ...item, ...values } : item)),
                );
                close();
              }}
              onCancel={close}
            />
          ) : (
            <StageRow
              stage={stage}
              canEdit={canEdit}
              onEdit={() => setEditing(stage.key)}
              onDelete={() => onChange(stages.filter(({ key }) => key !== stage.key))}
            />
          )
        }
      </SortableRows>
      {stages.length === 0 && (
        <p className="text-muted px-3 py-4 text-sm">{PIPELINES_TEXT.NO_STAGES}</p>
      )}
      {canEdit && (
        <div className="border-line border-t px-3">
          {editing === ADDING ? (
            <StageForm
              {...takenBy()}
              onSave={(values) => {
                const stage = { ...values, id: null, key: newKey() };
                // An open stage goes before the ones that end a lead
                const end = stages.findIndex(({ type }) => type !== 'open');
                const at = values.type === 'open' && end > 0 ? end : stages.length;
                onChange([...stages.slice(0, at), stage, ...stages.slice(at)]);
                close();
              }}
              onCancel={close}
            />
          ) : (
            <button
              type="button"
              onClick={() => setEditing(ADDING)}
              className="flex h-10 items-center gap-2 font-medium hover:underline"
            >
              <Plus size={16} />
              {PIPELINES_TEXT.ADD_STAGE}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
