import { describe, expect, it } from 'vitest';
import type { Pipeline, Stage } from './pipelines.types';
import { bodyOf, changesOf, copyOf, draftOf, nameErrorOf, stagesErrorOf } from './pipelines.utils';

const stage = (name: string, order: number, type: Stage['type'] = 'open'): Stage => ({
  id: name,
  name,
  colour: 'grey',
  order,
  type,
  auto_rule: null,
});

const PIPELINE: Pipeline = {
  id: 'finance',
  name: 'Finance',
  module: 'leads',
  is_default: true,
  default_rule: { purchase_type: 'finance' },
  leads_count: 3,
  stages: [
    stage('Created', 0),
    stage('Visit', 1),
    stage('Sold', 2, 'won'),
    stage('Lost', 3, 'lost'),
  ],
};

describe('changesOf', () => {
  it('is empty for the saved pipeline and names a new one', () => {
    expect(changesOf(PIPELINE, draftOf(PIPELINE))).toEqual([]);
    expect(changesOf(undefined, draftOf(PIPELINE))).toEqual(['new pipeline']);
  });

  it('counts added, deleted, edited and moved stages', () => {
    const draft = draftOf(PIPELINE);
    const [created, visit, sold, lost] = draft.stages;
    if (!created || !visit || !sold || !lost) throw new Error('The stages are missing');
    const extra = { ...created, id: null, key: 'new', name: 'Numbers' };
    expect(changesOf(PIPELINE, { ...draft, stages: [...draft.stages, extra] })).toEqual([
      '1 stage added',
    ]);
    expect(changesOf(PIPELINE, { ...draft, stages: [created, sold, lost] })).toEqual([
      '1 stage deleted',
    ]);
    expect(changesOf(PIPELINE, { ...draft, stages: [created, sold, visit, lost] })).toEqual([
      'new order',
    ]);
    expect(
      changesOf(PIPELINE, {
        ...draft,
        name: 'Loan',
        stages: [created, { ...visit, colour: 'blue' }, sold, lost],
      }),
    ).toEqual(['name', '1 stage edited']);
  });
});

describe('checks', () => {
  it('needs a name nobody else has', () => {
    const draft = draftOf(PIPELINE);
    expect(nameErrorOf(draft, [PIPELINE])).toBeUndefined();
    expect(nameErrorOf({ ...draft, name: ' ' }, [PIPELINE])).toBeDefined();
    expect(nameErrorOf({ ...draft, id: null, name: 'finance ' }, [PIPELINE])).toBeDefined();
  });

  it('needs one stage, of any type', () => {
    const { stages } = draftOf(PIPELINE);
    expect(stagesErrorOf(stages)).toBeUndefined();
    expect(stagesErrorOf(stages.filter(({ type }) => type === 'open'))).toBeUndefined();
    expect(stagesErrorOf([])).toBeDefined();
  });
});

describe('copyOf', () => {
  it('has no ids, is not the default and keeps the name short', () => {
    const copy = copyOf(draftOf(PIPELINE), 10);
    expect(copy.name).toBe('Finan copy');
    expect(copy.is_default).toBe(false);
    expect(bodyOf(copy).stages.every(({ id }) => id === null)).toBe(true);
  });
});
