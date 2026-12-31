import { WORK_OF_RULE, type FollowUp, type JourneyStep } from '@/modules/leads';
import type { LeadStage, Stage } from '@/modules/pipelines';
import type { MockLead, SavedPipeline } from '../mocks.types';
import { stepIndex } from './journey.data';
import { pipelineById, STANDARD_ID } from './pipelines.data';

const WON: readonly string[] = ['sold', 'acquired'];
const LOST: readonly string[] = ['junk_lead', 'bought_elsewhere', 'not_qualified'];

const pipelineOf = (lead: MockLead): SavedPipeline => pipelineById(lead.pipeline_id ?? STANDARD_ID);

const isTicked = ({ ticked_stages: ticked = [] }: MockLead, { id }: Stage): boolean =>
  ticked.includes(id);

/** The work of an auto stage was done, or the staff ticked a manual one. */
const isReached = (lead: MockLead, stage: Stage): boolean =>
  stage.auto_rule
    ? stepIndex(WORK_OF_RULE[stage.auto_rule]) <= stepIndex(lead.journey_stage)
    : isTicked(lead, stage);

/** The furthest open stage by the work alone. */
const reachedStage = (lead: MockLead, stages: readonly Stage[]): Stage | undefined =>
  stages.findLast((stage) => stage.type === 'open' && isReached(lead, stage)) ?? stages[0];

/** The stage a closed lead ends in; undefined when it is open or the pipeline has no such stage. */
const endStageOf = (lead: MockLead, stages: readonly Stage[]): Stage | undefined => {
  if (WON.includes(lead.status_code)) return stages.find(({ type }) => type === 'won');
  if (LOST.includes(lead.status_code)) return stages.find(({ type }) => type === 'lost');
  return undefined;
};

/** The end stage, else where the form or the work put the lead. */
const stageOf = (lead: MockLead, { stages }: SavedPipeline): Stage | undefined => {
  const end = endStageOf(lead, stages);
  if (end) return end;
  return stages.find(({ id }) => id === lead.stage_id) ?? reachedStage(lead, stages);
};

/** The pipeline of a lead, and where it is in it. */
export const leadStageOf = (lead: MockLead): LeadStage | undefined => {
  const pipeline = pipelineOf(lead);
  const stage = stageOf(lead, pipeline);
  if (!stage) return undefined;
  const { id, name, order, type } = stage;
  return {
    pipeline: { id: pipeline.id, name: pipeline.name },
    stage: { id, name, order, type },
    stage_count: pipeline.stages.filter((item) => item.type !== 'lost').length,
  };
};

/** The stages of the lead's pipeline as its journey; a lost lead keeps what it had reached. */
export const demoJourneyOf = (lead: MockLead): JourneyStep[] => {
  const { stages } = pipelineOf(lead);
  const own = stageOf(lead, { ...pipelineOf(lead) });
  const current = own?.type === 'lost' ? reachedStage(lead, stages) : own;
  const stateOf = (stage: Stage): JourneyStep['state'] => {
    if (!current || stage.order > current.order) return 'pending';
    // An appointment that is gone can be booked again
    const isGone =
      stage.id === current.id && stage.auto_rule === 'appointment_booked' && !lead.appointment;
    if (isGone) return 'pending';
    const isDone = stage.id === current.id || stage.auto_rule !== null || isTicked(lead, stage);
    return isDone ? 'done' : 'skipped';
  };
  return stages
    .filter(({ type }) => type !== 'lost')
    .map((stage) => ({
      code: stage.id,
      label: stage.name,
      is_manual: stage.auto_rule === null,
      auto_rule: stage.auto_rule,
      state: stateOf(stage),
    }));
};

/** Work moves a lead on from the stage chosen by hand, never back. */
export const advanceStage = (lead: MockLead, step: string): void => {
  const { stages } = pipelineOf(lead);
  const chosen = stages.find(({ id }) => id === lead.stage_id);
  const next = stages.find(({ auto_rule: rule }) => rule !== null && WORK_OF_RULE[rule] === step);
  if (chosen && next && next.order > chosen.order) lead.stage_id = next.id;
};

/** Why the stage cannot be ticked by hand, or undefined. */
export const tickError = (lead: MockLead, stageId: string): string | undefined => {
  const stage = pipelineOf(lead).stages.find(({ id }) => id === stageId);
  if (!stage) return 'This stage is not in the pipeline of the lead';
  return stage.auto_rule ? 'This stage is ticked by the work itself' : undefined;
};

/** Ticks a manual stage, which moves the lead there, or takes the tick away again. */
export const tickStage = (lead: MockLead, stageId: string, isDone: boolean): void => {
  const pipeline = pipelineOf(lead);
  const stage = pipeline.stages.find(({ id }) => id === stageId);
  const current = stageOf(lead, pipeline);
  if (!stage || !current) return;
  const others = (lead.ticked_stages ?? []).filter((id) => id !== stageId);
  lead.ticked_stages = isDone ? [...others, stageId] : others;
  if (isDone && stage.order > current.order) lead.stage_id = stageId;
  if (!isDone && lead.stage_id === stageId) lead.stage_id = null;
};

const CLOSED: readonly string[] = ['sold', 'acquired', 'bought_elsewhere', 'junk_lead'];

/** What the team still owes the lead; a closed lead needs nothing. */
export const followUpsOf = (lead: MockLead): FollowUp[] => {
  if (CLOSED.includes(lead.status_code)) return [];
  const isMissed = lead.follow_up === 'missed_appointment';
  return [
    ...(lead.next_action?.is_overdue ? (['overdue'] as const) : []),
    ...(lead.next_action ? [] : (['no_next_action'] as const)),
    ...(isMissed ? (['missed_appointment'] as const) : []),
  ];
};
