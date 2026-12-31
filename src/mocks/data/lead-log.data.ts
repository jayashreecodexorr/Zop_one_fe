import type { LeadLogEntry } from '@/modules/leads';
import { localDateTime } from '@/shared/utils/format-date';
import { activityAt, december } from '../mock-utils';
import type { MockLead } from '../mocks.types';
import { DEMO_STEPS, stepIndex } from './journey.data';
import { DEALERSHIP, USERS } from './users.data';

const HOUR_MS = 3_600_000;
/** Seeded steps are this far apart, the last one at the latest activity. */
const STEP_HOURS = 20;

/**
 * The seeded history of a lead: created, then every journey step it reached. The BDC agent made
 * the first contact and booked the appointment; the owner did the rest.
 */
export const seedLogOf = (lead: MockLead): LeadLogEntry[] => {
  const reached = stepIndex(lead.journey_stage);
  const end = new Date(activityAt(lead)).getTime();
  const at = (stepsBack: number) => localDateTime(new Date(end - stepsBack * STEP_HOURS * HOUR_MS));
  const owner = lead.owner?.name ?? DEALERSHIP;
  return [
    {
      id: 'log-1',
      type: 'status',
      from: null,
      status: 'not_contacted',
      author: owner,
      at: at(reached),
    },
    ...DEMO_STEPS.slice(1, reached + 1).map(({ code }, index): LeadLogEntry => ({
      id: `log-step-${index + 1}`,
      type: 'journey',
      stage: code,
      author: code === 'contacted' || code === 'appointment' ? USERS.sam.name : owner,
      at: at(reached - 1 - index),
    })),
    ...(lead.status_code === 'not_contacted'
      ? []
      : [
          {
            id: 'log-status',
            type: 'status' as const,
            from: 'not_contacted' as const,
            status: lead.status_code,
            author: owner,
            at: at(0),
          },
        ]),
  ];
};

/** The first line of a lead made in the demo: who created it. */
export const createdLogOf = (author: string): LeadLogEntry[] => [
  {
    id: 'log-1',
    type: 'status',
    from: null,
    status: 'not_contacted',
    author,
    at: localDateTime(new Date()),
  },
];

/** Michael Smith, the lead of the reference design. */
export const MICHAEL_LOG: LeadLogEntry[] = [
  {
    id: 'log-1',
    type: 'status',
    from: null,
    status: 'not_contacted',
    author: 'System',
    at: december(8, '10:02'),
  },
  {
    id: 'log-2',
    type: 'assigned',
    assignees: [USERS.devin, USERS.sam],
    author: 'Arun B.',
    at: december(8, '10:03'),
  },
  {
    id: 'log-3',
    type: 'journey',
    stage: 'contacted',
    author: USERS.sam.name,
    at: december(8, '10:12'),
  },
  {
    id: 'log-4',
    type: 'event',
    event: 'appointment_booked',
    detail: 'Test Drive',
    author: USERS.sam.name,
    at: december(8, '10:20'),
  },
  {
    id: 'log-5',
    type: 'journey',
    stage: 'appointment',
    author: USERS.sam.name,
    at: december(8, '10:20'),
  },
  {
    id: 'log-6',
    type: 'event',
    event: 'next_action_saved',
    detail: 'Call to confirm appointment',
    author: USERS.sam.name,
    at: december(8, '10:20'),
  },
  { id: 'log-7', type: 'note_pinned', author: USERS.sam.name, at: december(8, '10:25') },
];
