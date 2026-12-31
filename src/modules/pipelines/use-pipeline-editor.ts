import { useState } from 'react';
import { SHORT_NAME_MAX } from '@/shared/constants/validation.constants';
import { notify } from '@/shared/utils/notify';
import type { PipelineDraft } from './pipeline-editor.types';
import {
  useCreatePipelineMutation,
  useGetPipelinesQuery,
  useUpdatePipelineMutation,
} from './pipelines.api';
import { PIPELINES_TEXT } from './pipelines.constants';
import {
  bodyOf,
  changesOf,
  copyOf,
  draftOf,
  nameErrorOf,
  newDraft,
  stagesErrorOf,
} from './pipelines.utils';

/** The open pipeline, its unsaved changes and the save. */
export function usePipelineEditor() {
  const { data: pipelines, error, refetch } = useGetPipelinesQuery('leads');
  const [openId, setOpenId] = useState<string>();
  /** Set by the first change; until then the saved pipeline shows. */
  const [edited, setEdited] = useState<PipelineDraft>();
  const [isChecked, setIsChecked] = useState(false);
  const [create, creating] = useCreatePipelineMutation();
  const [update, updating] = useUpdatePipelineMutation();

  const isNew = edited?.id === null;
  const saved = isNew
    ? undefined
    : (pipelines?.find(({ id }) => id === openId) ??
      pipelines?.find((pipeline) => pipeline.is_default) ??
      pipelines?.[0]);
  const draft = edited ?? (saved && draftOf(saved));
  const changes = draft && edited ? changesOf(saved, draft) : [];

  /** Opens another pipeline or a new draft; what was not saved is gone. */
  const show = (id: string | undefined, next?: PipelineDraft) => {
    setOpenId(id);
    setEdited(next);
    setIsChecked(false);
    creating.reset();
    updating.reset();
  };

  const nameError = draft && nameErrorOf(draft, pipelines ?? []);
  const stagesError = draft && stagesErrorOf(draft.stages);

  const save = async () => {
    if (!draft) return;
    setIsChecked(true);
    if (nameError || stagesError) return;
    const body = bodyOf(draft);
    const { data } = await (draft.id === null ? create(body) : update({ id: draft.id, ...body }));
    if (!data) return;
    notify.success(PIPELINES_TEXT.SAVED);
    show(data.id);
  };

  return {
    pipelines,
    loadError: error,
    refetch,
    draft,
    saved,
    isNew,
    changes,
    isSaving: creating.isLoading || updating.isLoading,
    nameError: isChecked ? nameError : undefined,
    saveError: (creating.error ?? updating.error)?.message ?? (isChecked ? stagesError : undefined),
    change: (patch: Partial<PipelineDraft>) => draft && setEdited({ ...draft, ...patch }),
    open: (id?: string) => show(id),
    openNew: () => show(undefined, newDraft()),
    duplicate: () => saved && show(undefined, copyOf(draftOf(saved), SHORT_NAME_MAX)),
    save,
  };
}
