import type { UserSummary } from '@/shared/types/user.types';
import { dayFromToday } from '../mock-utils';
import type { MockTask, TaskSeed, TaskStat } from '../mocks.types';
import { LEADS } from './leads.data';
import { LOCATIONS } from './locations.data';
import { USERS } from './users.data';

/** Devin's tasks of the brief: 6 overdue, 8 today, 5 upcoming and 4 done today. */
const DEVIN_OPEN: TaskSeed[] = [
  ['call', 'Follow-up call', 'James Brown', -2, '10:00'],
  ['message', 'Send vehicle photos', 'Barbara Jones', -1, '13:30'],
  ['email', 'Email quote', 'Lisa Wong', -1, '15:00'],
  ['call', 'Call back about trade-in', 'Emily Clark', -3, '11:00'],
  ['email', 'Send brochure', 'Jason Scott', -1, '09:00'],
  ['message', 'Follow-up text', 'Omar Hassan', -2, '16:00'],
  ['call', 'Call to confirm appointment', 'Michael Smith', 0, '12:00'],
  ['task', 'Prepare numbers', 'Amanda Lee', 0, '14:00'],
  ['message', 'Send directions to showroom', 'Jason Rossi', 0, '12:30'],
  ['call', 'Call about colours', 'Maria Adams', 0, '10:00'],
  ['call', 'Follow-up call', 'Lisa Russo', 0, '11:00'],
  ['email', 'Send trade-in estimate', 'James Patel', 0, '15:30'],
  ['task', 'Check finance options', 'Sarah Miller', 0, '16:00'],
  ['message', 'Text reminder', 'Mark Sharma', 0, '17:30'],
  ['call', 'Be-back call', 'Robert Patel', 1, '16:00'],
  ['email', 'Send finance documents', 'James Kaur', 2, '10:00'],
  ['call', 'Follow-up call', 'Emily Hassan', 3, '11:00'],
  ['message', 'Send photos', 'Omar Green', 4, '14:00'],
  ['call', 'Check in after test drive', 'Jason Garcia', 3, '15:00'],
];

const DEVIN_DONE: TaskSeed[] = [
  ['call', 'Confirm test drive', 'Sarah Wilson', 0, '09:00'],
  ['call', 'First call', 'Victor Nguyen', 0, '09:15'],
  ['email', 'Send quote', 'Michael Brown', 0, '09:40'],
  ['message', 'Send vehicle photos', 'Raj Singh', 0, '10:20'],
];

/** Open tasks of the rest of the team: 64 in Brampton with Devin's. */
const TEAM_COUNTS: [UserSummary, number][] = [
  [USERS.laura, 16],
  [USERS.vivek, 13],
  [USERS.sam, 16],
];
const TEAM_STEPS: [MockTask['type'], string][] = [
  ['call', 'Follow-up call'],
  ['message', 'Send vehicle photos'],
  ['email', 'Email quote'],
  ['call', 'First call'],
  ['task', 'Prepare numbers'],
];
const DAYS = [-1, 0, 2];
const HOURS = ['10:00', '11:30', '14:00', '15:30', '17:00'];

let count = 0;
const taskOf = (
  [type, title, customer, day, time]: TaskSeed,
  owner: UserSummary,
  isDone = false,
): MockTask => {
  count += 1;
  const lead = LEADS.find((item) => item.name === customer);
  const at = dayFromToday(day, time);
  return {
    id: `task-${count}`,
    lead_id: lead?.id ?? null,
    customer,
    type,
    title,
    due_at: at,
    owner,
    done_at: isDone ? at : null,
    location_id: LOCATIONS.brampton.id,
  };
};

const teamTasks = (): MockTask[] =>
  TEAM_COUNTS.flatMap(([owner, total]) => {
    const leads = LEADS.filter(
      (lead) => lead.owner?.id === owner.id && lead.status_code !== 'bought_elsewhere',
    );
    return Array.from({ length: total }, (_, index) => {
      const [type, title] = TEAM_STEPS[index % TEAM_STEPS.length] ?? ['call', 'Follow-up call'];
      const customer = leads[index % Math.max(leads.length, 1)]?.name ?? '';
      return taskOf(
        [
          type,
          title,
          customer,
          DAYS[index % DAYS.length] ?? 0,
          HOURS[index % HOURS.length] ?? '10:00',
        ],
        owner,
      );
    });
  });

export const TASKS: MockTask[] = [
  ...DEVIN_OPEN.map((seed) => taskOf(seed, USERS.devin)),
  ...DEVIN_DONE.map((seed) => taskOf(seed, USERS.devin, true)),
  ...teamTasks(),
];

/** Done this week and on time: fixed numbers of the brief until the backend counts them. */
export const TASK_STATS: Readonly<Record<string, TaskStat>> = {
  [USERS.devin.id]: [46, 82],
  [USERS.laura.id]: [51, 88],
  [USERS.vivek.id]: [33, 76],
  [USERS.sam.id]: [64, 91],
};

export const nextTaskId = (): string => `task-${(count += 1)}`;
