import { describe, expect, it } from 'vitest';
import type { TaskItem } from './tasks.types';
import { toTask, toTaskStep } from './tasks.utils';

const ITEM: TaskItem = {
  id: 'task',
  lead_id: 'lead',
  customer: 'John Smith',
  task_type: 'sms',
  title: 'Send photos',
  due_at: '2026-12-30T14:00:00.000Z',
  assigned_to: 'user',
  assigned_to_name: 'Sara Sales',
  completed_at: null,
};

describe('tasks', () => {
  it('shows a task of the backend: an sms is a message, other types are a task', () => {
    expect(toTask(ITEM)).toMatchObject({
      type: 'message',
      task_type: 'sms',
      owner: { id: 'user', name: 'Sara Sales' },
      done_at: null,
    });
    expect(toTask({ ...ITEM, task_type: 'collect_documents' }).type).toBe('task');
  });

  it('names nobody when the task has no owner', () => {
    expect(toTask({ ...ITEM, assigned_to: null, assigned_to_name: null }).owner.name).toBe(
      'Unassigned',
    );
  });

  it('sends the type of the backend and the time with its time zone', () => {
    expect(
      toTaskStep({ task_type: 'follow_up', title: ' Numbers ', due_at: '2026-12-30T10:00' }),
    ).toEqual({
      task_type: 'follow_up',
      title: 'Numbers',
      due_at: new Date('2026-12-30T10:00').toISOString(),
    });
  });
});
