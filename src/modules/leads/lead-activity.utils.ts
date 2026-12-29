import type { LeadActivity, LeadLogEntry } from './leads.types';

/** The backend writes "Task: title" for every change of a task. */
const TASK_PREFIX = /^Task(?=: )/;
const TASK_EVENTS: Readonly<Record<string, string>> = {
  task_added: 'Task added',
  task_completed: 'Task done',
  task_changed: 'Task changed',
};

const textOf = ({ event_code: code, summary }: LeadActivity): string => {
  const text = summary.replace(TASK_PREFIX, TASK_EVENTS[code] ?? 'Task');
  return text.charAt(0).toUpperCase() + text.slice(1);
};

/**
 * Everything that happened on a lead, the oldest first like its log. The log has the changes of the
 * lead itself; the activity adds its tasks, inquiries, calls and files. A change of the lead is in
 * both with the same time, so it is taken from the log.
 */
export const withActivity = (
  log: readonly LeadLogEntry[],
  activity: readonly LeadActivity[],
): LeadLogEntry[] => {
  const logged = new Set(log.map(({ at }) => Date.parse(at)));
  const extra = activity
    .filter((item) => item.record_type !== 'lead' || !logged.has(Date.parse(item.occurred_at)))
    .map((item): LeadLogEntry => ({
      id: item.id,
      type: 'activity',
      author: item.actor,
      at: item.occurred_at,
      summary: textOf(item),
    }));
  // Newest first from the API: turned round, so entries of the same moment keep their order
  return [...log, ...extra.reverse()].sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
};
