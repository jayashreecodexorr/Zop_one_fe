import { useState } from 'react';
import { useCan } from '@/modules/auth';
import { Button } from '@/shared/components/ui/button';
import { Dialog } from '@/shared/components/ui/dialog';
import { DiscardDialog } from '@/shared/components/ui/discard-dialog';
import { ErrorState } from '@/shared/components/ui/empty-state';
import { FormError } from '@/shared/components/ui/form';
import { RowsSkeleton } from '@/shared/components/ui/skeletons';
import { COMMON_TEXT } from '@/shared/constants/text.constants';
import { busyTextOf } from '@/shared/utils/busy-text';
import type { PendingLeave, PipelinesDialogProps } from '../pipeline-editor.types';
import { PIPELINES_TEXT } from '../pipelines.constants';
import { usePipelineEditor } from '../use-pipeline-editor';
import { DeletePipelineDialog } from './delete-pipeline-dialog';
import { PipelineEditor } from './pipeline-editor';
import { PipelineList } from './pipeline-list';

/** The sales processes of the dealership. Without `pipelines.manage` nothing can be changed. */
export function PipelinesDialog({ onClose, onBack }: PipelinesDialogProps) {
  const canEdit = useCan('pipelines.manage');
  const editor = usePipelineEditor();
  const { pipelines, draft, saved, changes, isSaving } = editor;
  /** What runs after the user agrees to lose the changes. */
  const [pending, setPending] = useState<PendingLeave>();
  const [isDeleting, setIsDeleting] = useState(false);

  /** Asks first when something is not saved. */
  const leave = (run: () => void) => (changes.length > 0 ? setPending({ run }) : run());

  return (
    <Dialog
      title={PIPELINES_TEXT.TITLE}
      subtitle={PIPELINES_TEXT.SUBTITLE}
      size="2xl"
      isLocked={isSaving}
      onClose={() => leave(onClose)}
      onBack={onBack && (() => leave(onBack))}
    >
      <div className="border-line divide-line -mx-6 grid min-h-0 flex-1 border-y max-md:grid-rows-[auto_minmax(0,1fr)] max-md:divide-y md:grid-cols-[280px_minmax(0,1fr)] md:divide-x">
        {pipelines && draft ? (
          <>
            <PipelineList
              pipelines={pipelines}
              openId={saved?.id ?? null}
              newName={editor.isNew ? draft.name : undefined}
              canEdit={canEdit}
              isBusy={isSaving}
              onOpen={({ id }) => id !== saved?.id && leave(() => editor.open(id))}
              onNew={() => leave(editor.openNew)}
            />
            <PipelineEditor
              // Another pipeline closes a stage that is in edit
              key={saved?.id ?? 'new'}
              draft={draft}
              saved={saved}
              canEdit={canEdit}
              nameError={editor.nameError}
              onChange={editor.change}
              onDuplicate={() => leave(editor.duplicate)}
              onDelete={() =>
                leave(() => {
                  editor.open(saved?.id);
                  setIsDeleting(true);
                })
              }
            />
          </>
        ) : (
          <div className="p-5 md:col-span-2">
            {editor.loadError ? (
              <ErrorState
                message={editor.loadError.message}
                onRetry={() => void editor.refetch()}
              />
            ) : (
              <RowsSkeleton rows={9} />
            )}
          </div>
        )}
      </div>
      <div className="mt-3 empty:hidden">
        <FormError message={editor.saveError} />
      </div>
      <footer className="mt-4 flex shrink-0 flex-wrap items-center justify-end gap-2">
        {changes.length > 0 && (
          <p className="text-attention mr-auto text-compact font-medium">
            {PIPELINES_TEXT.UNSAVED}: {changes.join(', ')}
          </p>
        )}
        <Button variant="outline" disabled={isSaving} onClick={() => leave(onClose)}>
          {canEdit ? COMMON_TEXT.CANCEL : COMMON_TEXT.CLOSE}
        </Button>
        {canEdit && (
          <Button disabled={isSaving || changes.length === 0} onClick={() => void editor.save()}>
            {isSaving ? busyTextOf(PIPELINES_TEXT.SAVE) : PIPELINES_TEXT.SAVE}
          </Button>
        )}
      </footer>
      {pending && (
        <DiscardDialog
          onDiscard={() => {
            setPending(undefined);
            pending.run();
          }}
          onClose={() => setPending(undefined)}
        />
      )}
      {isDeleting && saved && pipelines && (
        <DeletePipelineDialog
          pipeline={saved}
          others={pipelines.filter(({ id }) => id !== saved.id)}
          onDeleted={() => {
            setIsDeleting(false);
            editor.open();
          }}
          onClose={() => setIsDeleting(false)}
        />
      )}
    </Dialog>
  );
}
