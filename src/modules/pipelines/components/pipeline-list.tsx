import { Plus } from 'lucide-react';
import { cn } from '@/shared/utils/cn';
import type { PipelineListProps } from '../pipeline-editor.types';
import { PIPELINES_TEXT } from '../pipelines.constants';

const ITEM = 'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left';

/** Every pipeline of the dealership; the open one is grey. */
export function PipelineList({
  pipelines,
  openId,
  newName,
  canEdit,
  isBusy,
  onOpen,
  onNew,
}: PipelineListProps) {
  return (
    <nav aria-label={PIPELINES_TEXT.LIST} className="flex min-h-0 flex-col gap-3 p-4">
      <h3 className="text-subheading font-bold">
        {PIPELINES_TEXT.LIST}{' '}
        <span className="text-muted font-medium">/ {PIPELINES_TEXT.LEADS}</span>
      </h3>
      <ul className="flex min-h-0 flex-col gap-0.5 overflow-y-auto">
        {pipelines.map((pipeline) => {
          const isOpen = pipeline.id === openId;
          return (
            <li key={pipeline.id}>
              <button
                type="button"
                aria-current={isOpen}
                disabled={isBusy}
                onClick={() => onOpen(pipeline)}
                className={cn(ITEM, isOpen ? 'bg-tint' : 'hover:bg-slate-50')}
              >
                <span
                  className={cn(
                    'size-2 shrink-0 rounded-full',
                    pipeline.is_default ? 'bg-primary' : 'bg-slate-300',
                  )}
                />
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{pipeline.name}</span>
                  <span className="text-muted block text-xs">
                    {[
                      pipeline.is_default && PIPELINES_TEXT.DEFAULT,
                      PIPELINES_TEXT.STAGES_COUNT(pipeline.stages.length),
                      PIPELINES_TEXT.LEADS_COUNT(pipeline.leads_count),
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
        {newName !== undefined && (
          <li className={cn(ITEM, 'bg-tint')}>
            <span className="border-primary size-2 shrink-0 rounded-full border" />
            <span className="truncate font-semibold">{newName.trim() || PIPELINES_TEXT.NEW}</span>
          </li>
        )}
      </ul>
      {canEdit && (
        <button
          type="button"
          disabled={isBusy}
          onClick={onNew}
          className="flex h-9 shrink-0 items-center gap-2 rounded-lg px-2.5 font-medium hover:bg-slate-50"
        >
          <Plus size={16} />
          {PIPELINES_TEXT.NEW}
        </button>
      )}
      <p className="text-muted mt-auto text-xs max-md:hidden">{PIPELINES_TEXT.NOTE}</p>
    </nav>
  );
}
