import { http } from 'msw';
import type { DeletePipelineArgs, Pipeline, SavePipelineDto } from '@/modules/pipelines';
import { leadStageOf } from '../data/lead-stage.data';
import { LEADS } from '../data/leads.data';
import { allPipelines, movePipeline, savePipelines } from '../data/pipelines.data';
import { can } from '../data/scope.data';
import { apiUrl, created, failure, notFound, success } from '../mock-utils';
import type { IdParams, SavedPipeline } from '../mocks.types';

const URL_ONE = apiUrl('/pipelines/:id');
const NAME_MAX = 40;

const pipelineIdsOfLeads = (): (string | undefined)[] =>
  LEADS.map((lead) => leadStageOf(lead)?.pipeline.id);

const withCount = (pipeline: SavedPipeline): Pipeline => ({
  ...pipeline,
  leads_count: pipelineIdsOfLeads().filter((id) => id === pipeline.id).length,
});

/** What is wrong with the body, or undefined. */
const bodyError = ({ name, stages }: SavePipelineDto): string | undefined => {
  const isBad = (text: string) => !text.trim() || text.length > NAME_MAX;
  if (isBad(name)) return 'Enter a pipeline name';
  if (stages.length === 0) return 'Add at least one stage';
  if (stages.some((stage) => isBad(stage.name))) return 'Every stage needs a name';
  const names = stages.map((stage) => stage.name.trim().toLowerCase());
  if (new Set(names).size < names.length) return 'Two stages have the same name';
  const rules = stages.flatMap(({ auto_rule: rule }) => rule ?? []);
  return new Set(rules).size < rules.length ? 'Two stages tick by the same work' : undefined;
};

const isTaken = (name: string, id?: string): boolean =>
  allPipelines().some(
    (item) => item.id !== id && item.name.toLowerCase() === name.trim().toLowerCase(),
  );

const toPipeline = (id: string, dto: SavePipelineDto): SavedPipeline => ({
  id,
  name: dto.name.trim(),
  module: 'leads',
  is_default: dto.is_default,
  default_rule: dto.default_rule,
  stages: dto.stages.map((stage, order) => ({
    ...stage,
    id: stage.id ?? crypto.randomUUID(),
    name: stage.name.trim(),
    order,
  })),
});

/** Only one pipeline is the default, and only one takes a purchase type: the one saved last. */
const store = (saved: SavedPipeline): void => {
  const isNew = !allPipelines().some(({ id }) => id === saved.id);
  const all = isNew ? [...allPipelines(), saved] : allPipelines();
  const type = saved.default_rule?.purchase_type;
  savePipelines(
    all.map((item) => {
      if (item.id === saved.id) return saved;
      const hasSameRule = type !== undefined && item.default_rule?.purchase_type === type;
      return {
        ...item,
        is_default: item.is_default && !saved.is_default,
        default_rule: hasSameRule ? null : item.default_rule,
      };
    }),
  );
};

/** The sales processes of the dealership. */
export const pipelinesHandlers = [
  http.get(apiUrl('/pipelines'), ({ request }) => {
    const wanted = new URL(request.url).searchParams.get('module');
    return success(
      allPipelines()
        .filter(({ module: own }) => own === wanted)
        .map(withCount),
    );
  }),
  http.post<never, SavePipelineDto>(apiUrl('/pipelines'), async ({ request }) => {
    if (!can(request, 'pipelines.manage')) return failure('FORBIDDEN');
    const dto = await request.json();
    const error = bodyError(dto);
    if (error) return failure('VALIDATION_FAILED', error);
    if (isTaken(dto.name)) return failure('ALREADY_EXISTS', 'Another pipeline has this name');
    const pipeline = toPipeline(crypto.randomUUID(), dto);
    store(pipeline);
    return created(withCount(pipeline), 'Pipeline saved');
  }),
  http.patch<IdParams, SavePipelineDto>(URL_ONE, async ({ params, request }) => {
    if (!can(request, 'pipelines.manage')) return failure('FORBIDDEN');
    const old = allPipelines().find(({ id }) => id === params.id);
    if (!old) return notFound();
    const dto = await request.json();
    const error = bodyError(dto);
    if (error) return failure('VALIDATION_FAILED', error);
    if (isTaken(dto.name, old.id)) {
      return failure('ALREADY_EXISTS', 'Another pipeline has this name');
    }
    if (old.is_default && !dto.is_default) {
      return failure('INVALID_STATE', 'Make another pipeline the default first');
    }
    const pipeline = toPipeline(old.id, dto);
    store(pipeline);
    return success(withCount(pipeline), 'Pipeline saved');
  }),
  http.delete<IdParams, Omit<DeletePipelineArgs, 'id'>>(URL_ONE, async ({ params, request }) => {
    if (!can(request, 'pipelines.manage')) return failure('FORBIDDEN');
    const pipeline = allPipelines().find(({ id }) => id === params.id);
    if (!pipeline) return notFound();
    if (pipeline.is_default) {
      return failure('INVALID_STATE', 'Make another pipeline the default first');
    }
    const { move_to_pipeline_id: targetId } = await request.json();
    const target = allPipelines().find(({ id }) => id === targetId && id !== pipeline.id);
    if (withCount(pipeline).leads_count > 0 && !target) {
      return failure('VALIDATION_FAILED', 'Choose where its leads go');
    }
    if (target) movePipeline(pipeline.id, target.id);
    savePipelines(allPipelines().filter(({ id }) => id !== pipeline.id));
    return success(null, 'Pipeline deleted');
  }),
];
