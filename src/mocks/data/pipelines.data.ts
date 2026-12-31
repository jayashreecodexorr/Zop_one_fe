import type { AutoRule, Stage } from '@/modules/pipelines';
import { isRecord } from '@/shared/utils/is-record';
import { readDemo, saveDemo } from '../demo-store';
import type { SavedPipeline } from '../mocks.types';

const stagesOf = (
  pipeline: string,
  rows: readonly [string, Stage['colour'], Stage['type'], AutoRule | null][],
): Stage[] =>
  rows.map(([name, colour, type, rule], order) => ({
    id: `${pipeline}-${order}`,
    name,
    colour,
    order,
    type,
    auto_rule: rule,
  }));

/** The sales journey every dealership starts with; it can be changed like any other pipeline. */
const STANDARD: SavedPipeline = {
  id: 'pipeline-standard',
  name: 'Standard',
  module: 'leads',
  is_default: true,
  default_rule: null,
  stages: stagesOf('standard', [
    ['Created', 'grey', 'open', 'lead_created'],
    ['Contacted', 'blue', 'open', 'first_contact'],
    ['Appt.', 'violet', 'open', 'appointment_booked'],
    ['Visit', 'amber', 'open', 'customer_checked_in'],
    ['Test Drive', 'green', 'open', 'test_drive_completed'],
    ['Numbers', 'indigo', 'open', 'quote_presented'],
    ['Sold', 'dark_green', 'won', 'marked_as_sold'],
  ]),
};
export const STANDARD_ID = STANDARD.id;

/** Demo pipelines of an older version; a browser may still keep them. */
const RETIRED: readonly string[] = ['pipeline-finance', 'pipeline-cash', 'pipeline-only-sell'];

const STORE_KEY = 'pipelines';
const MOVES_KEY = 'pipeline-moves';

const isPipeline = (value: unknown): value is SavedPipeline =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.name === 'string' &&
  Array.isArray(value.stages) &&
  value.stages.length > 0 &&
  value.stages.every((stage) => isRecord(stage) && typeof stage.id === 'string');

/** Read once; every lead of a list asks for them. */
let pipelines: SavedPipeline[] | undefined;

const readPipelines = (): SavedPipeline[] => {
  const saved = readDemo(STORE_KEY);
  if (!Array.isArray(saved) || saved.length === 0 || !saved.every(isPipeline)) return [STANDARD];
  const own = saved.filter(({ id }) => !RETIRED.includes(id));
  if (own.length === saved.length) return saved;
  const hasDefault = own.some(({ is_default: isDefault }) => isDefault);
  return [{ ...STANDARD, is_default: !hasDefault }, ...own];
};

/** The sales processes of the demo dealership, with the changes made in it. */
export const allPipelines = (): SavedPipeline[] => (pipelines ??= readPipelines());

export const savePipelines = (next: SavedPipeline[]): void => {
  pipelines = next;
  saveDemo(STORE_KEY, next);
};

const defaultPipeline = (): SavedPipeline =>
  allPipelines().find((pipeline) => pipeline.is_default) ?? allPipelines()[0] ?? STANDARD;

/** The pipeline of a new lead without a chosen one: that of its purchase type, else the default. */
export const pipelineForNew = (purchaseType: string | null): SavedPipeline =>
  allPipelines().find(({ default_rule: rule }) => rule?.purchase_type === purchaseType) ??
  defaultPipeline();

const movesOf = (): Record<string, unknown> => {
  const saved = readDemo(MOVES_KEY);
  return isRecord(saved) ? saved : {};
};

/** The leads of a deleted pipeline go to another one, also those that are seeded on a refresh. */
export const movePipeline = (from: string, to: string): void =>
  saveDemo(MOVES_KEY, { ...movesOf(), [from]: to });

/** The pipeline with this id, or the one that took its leads. */
export const pipelineById = (id: string): SavedPipeline => {
  const moves = movesOf();
  let current = id;
  // Every deleted pipeline moved once at most, so this ends
  while (!allPipelines().some((item) => item.id === current)) {
    const next = moves[current];
    if (typeof next !== 'string') return defaultPipeline();
    current = next;
  }
  return allPipelines().find((item) => item.id === current) ?? defaultPipeline();
};
