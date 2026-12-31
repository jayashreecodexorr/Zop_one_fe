import type { PipelineDraft, StageDraft } from './pipeline-editor.types';
import { PIPELINE_ERRORS, PIPELINES_TEXT } from './pipelines.constants';
import type { Pipeline, SavePipelineDto } from './pipelines.types';

let lastKey = 0;
/** A key for a stage without an id. */
export const newKey = (): string => {
  lastKey += 1;
  return `new-${lastKey}`;
};

export const draftOf = (pipeline: Pipeline): PipelineDraft => ({
  id: pipeline.id,
  name: pipeline.name,
  is_default: pipeline.is_default,
  default_rule: pipeline.default_rule,
  stages: [...pipeline.stages]
    .sort((first, second) => first.order - second.order)
    .map(({ id, name, colour, type, auto_rule: rule }) => ({
      key: id,
      id,
      name,
      colour,
      type,
      auto_rule: rule,
    })),
});

export const newDraft = (): PipelineDraft => ({
  id: null,
  name: '',
  is_default: false,
  default_rule: null,
  stages: [],
});

/** A copy to change and save as a new pipeline; the default stays with the first one. */
export const copyOf = (draft: PipelineDraft, maxLength: number): PipelineDraft => ({
  id: null,
  name: `${draft.name.slice(0, maxLength - PIPELINES_TEXT.COPY.length - 1)} ${PIPELINES_TEXT.COPY}`,
  is_default: false,
  default_rule: null,
  stages: draft.stages.map((stage) => ({ ...stage, id: null, key: newKey() })),
});

export const bodyOf = (draft: PipelineDraft): SavePipelineDto => ({
  module: 'leads',
  name: draft.name.trim(),
  is_default: draft.is_default,
  default_rule: draft.default_rule,
  stages: draft.stages.map(({ id, name, colour, type, auto_rule: rule }) => ({
    id,
    name: name.trim(),
    colour,
    type,
    auto_rule: rule,
  })),
});

const isSameName = (first: string, second: string): boolean =>
  first.trim().toLowerCase() === second.trim().toLowerCase();

export const nameErrorOf = (
  draft: PipelineDraft,
  pipelines: readonly Pipeline[],
): string | undefined => {
  if (!draft.name.trim()) return PIPELINE_ERRORS.NAME;
  return pipelines.some(({ id, name }) => id !== draft.id && isSameName(name, draft.name))
    ? PIPELINE_ERRORS.NAME_TAKEN
    : undefined;
};

export const stageNameErrorOf = (name: string, taken: readonly string[]): string | undefined => {
  if (!name.trim()) return PIPELINE_ERRORS.STAGE_NAME;
  return taken.some((other) => isSameName(other, name)) ? PIPELINE_ERRORS.STAGE_TAKEN : undefined;
};

/** A lead needs one place to stand; which stages there are is up to the dealership. */
export const stagesErrorOf = (stages: readonly StageDraft[]): string | undefined =>
  stages.length === 0 ? PIPELINE_ERRORS.NO_STAGES : undefined;

const countText = (count: number, what: string): string[] =>
  count > 0 ? [`${count} ${count === 1 ? 'stage' : 'stages'} ${what}`] : [];

/** What a save would change, for example ["1 stage added", "new order"]; empty when nothing. */
export const changesOf = (saved: Pipeline | undefined, draft: PipelineDraft): string[] => {
  if (!saved) return ['new pipeline'];
  const before = draftOf(saved);
  const kept = draft.stages.filter(({ id }) => before.stages.some((stage) => stage.id === id));
  const left = before.stages.filter(({ id }) => kept.some((stage) => stage.id === id));
  const edited = kept.filter((stage) => {
    const old = before.stages.find(({ id }) => id === stage.id);
    return (
      old &&
      (['name', 'colour', 'type', 'auto_rule'] as const).some((key) => old[key] !== stage[key])
    );
  });
  return [
    ...(before.name === draft.name.trim() ? [] : ['name']),
    ...(before.is_default === draft.is_default ? [] : ['default']),
    ...(before.default_rule?.purchase_type === draft.default_rule?.purchase_type
      ? []
      : ['purchase type']),
    ...countText(draft.stages.length - kept.length, 'added'),
    ...countText(before.stages.length - left.length, 'deleted'),
    ...countText(edited.length, 'edited'),
    ...(left.every(({ id }, index) => id === kept[index]?.id) ? [] : ['new order']),
  ];
};
