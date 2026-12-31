import { useState } from 'react';
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog';
import { SelectField } from '@/shared/components/ui/select';
import { notify } from '@/shared/utils/notify';
import type { DeletePipelineDialogProps } from '../pipeline-editor.types';
import { useDeletePipelineMutation } from '../pipelines.api';
import { PIPELINES_TEXT } from '../pipelines.constants';

/** With leads in it, the user first says where they go. */
export function DeletePipelineDialog({
  pipeline,
  others,
  onDeleted,
  onClose,
}: DeletePipelineDialogProps) {
  const [deletePipeline, { isLoading, error }] = useDeletePipelineMutation();
  const [targetId, setTargetId] = useState('');
  const [isChecked, setIsChecked] = useState(false);
  const hasLeads = pipeline.leads_count > 0;
  const missing = hasLeads && !targetId ? PIPELINES_TEXT.CHOOSE : undefined;

  const confirm = async () => {
    setIsChecked(true);
    if (missing) return;
    const result = await deletePipeline({
      id: pipeline.id,
      move_to_pipeline_id: targetId || null,
    });
    if (result.error) return;
    notify.success(PIPELINES_TEXT.DELETED);
    onDeleted();
  };

  return (
    <ConfirmDialog
      title={PIPELINES_TEXT.DELETE_TITLE}
      confirmLabel={PIPELINES_TEXT.DELETE}
      isDanger
      isLoading={isLoading}
      error={error?.message ?? (isChecked ? missing : undefined)}
      onConfirm={() => void confirm()}
      onClose={onClose}
    >
      <p>
        <strong>{pipeline.name}</strong> {PIPELINES_TEXT.DELETE_HINT}
      </p>
      {hasLeads && (
        <>
          <p>
            <strong>{PIPELINES_TEXT.LEADS_COUNT(pipeline.leads_count)}</strong>{' '}
            {PIPELINES_TEXT.MOVE_HINT}
          </p>
          <div className="text-ink pt-2 text-left">
            <SelectField
              label={PIPELINES_TEXT.MOVE_TO}
              placeholder={PIPELINES_TEXT.CHOOSE}
              options={others.map(({ id, name }) => ({ value: id, label: name }))}
              value={targetId}
              onChange={setTargetId}
            />
          </div>
        </>
      )}
    </ConfirmDialog>
  );
}
