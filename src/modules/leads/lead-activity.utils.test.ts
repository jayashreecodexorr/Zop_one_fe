import { describe, expect, it } from 'vitest';
import { withActivity } from './lead-activity.utils';
import type { LeadActivity, LeadLogEntry } from './leads.types';

const AT = '2026-12-28T12:00:00.000Z';
const LOG: LeadLogEntry[] = [
  { id: 'log', type: 'event', event: 'edited', detail: null, author: 'Sara', at: AT },
];
const item = (change: Partial<LeadActivity>): LeadActivity => ({
  id: 'activity',
  record_type: 'lead',
  event_code: 'edited',
  occurred_at: AT,
  actor: 'Sara',
  summary: 'edited',
  ...change,
});

describe('withActivity', () => {
  it('shows a change of the lead once', () => {
    expect(withActivity(LOG, [item({})])).toEqual(LOG);
  });

  it('adds what is only in the activity, the oldest first', () => {
    const task = {
      record_type: 'task',
      event_code: 'task_completed',
      summary: 'Task: Call back',
    };
    const all = withActivity(LOG, [
      item({ ...task, id: 'late', occurred_at: '2026-12-28T13:00:00.000Z' }),
      item({
        id: 'early',
        summary: 'lead status: working',
        occurred_at: '2026-12-28T11:00:00.000Z',
      }),
    ]);
    expect(all.map(({ id }) => id)).toEqual(['early', 'log', 'late']);
    expect(all[0]).toMatchObject({ summary: 'Lead status: working' });
    expect(all[2]).toMatchObject({ summary: 'Task done: Call back' });
  });
});
