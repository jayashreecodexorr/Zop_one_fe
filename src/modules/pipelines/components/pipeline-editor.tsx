import { Copy, Trash2 } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import type { PipelineEditorProps } from '../pipeline-editor.types';
import { PIPELINES_TEXT } from '../pipelines.constants';
import { JourneyPreview } from './journey-preview';
import { PipelineFields } from './pipeline-fields';
import { StagesTable } from './stages-table';

/** The open pipeline: its fields, how a lead shows it, and its stages. */
export function PipelineEditor({
  draft,
  saved,
  canEdit,
  nameError,
  onChange,
  onDuplicate,
  onDelete,
}: PipelineEditorProps) {
  return (
    <div className="flex min-h-0 flex-col gap-5 overflow-y-auto p-5">
      <header className="flex flex-wrap items-center gap-2">
        <h3 className="text-section min-w-0 flex-1 truncate font-bold">
          {draft.name.trim() || PIPELINES_TEXT.NEW}
        </h3>
        {canEdit && saved && (
          <>
            <Button variant="outline" size="sm" onClick={onDuplicate}>
              <Copy size={14} />
              {PIPELINES_TEXT.DUPLICATE}
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={saved.is_default}
              title={saved.is_default ? PIPELINES_TEXT.DEFAULT_LOCKED : undefined}
              onClick={onDelete}
              className="text-danger"
            >
              <Trash2 size={14} />
              {PIPELINES_TEXT.DELETE}
            </Button>
          </>
        )}
      </header>
      <PipelineFields
        draft={draft}
        saved={saved}
        canEdit={canEdit}
        nameError={nameError}
        onChange={onChange}
      />
      {draft.stages.some(({ type }) => type !== 'lost') && (
        <section className="flex flex-col gap-2">
          <h4 className="font-semibold">{PIPELINES_TEXT.PREVIEW}</h4>
          <JourneyPreview stages={draft.stages} />
        </section>
      )}
      <section className="flex flex-col gap-2">
        <h4 className="font-semibold">{PIPELINES_TEXT.STAGES}</h4>
        <StagesTable
          stages={draft.stages}
          canEdit={canEdit}
          onChange={(stages) => onChange({ stages })}
        />
      </section>
    </div>
  );
}
