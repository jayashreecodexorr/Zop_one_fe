import type { ConversationList, TimelineEvent } from '@/modules/conversations';
import { activityAt, december } from '../mock-utils';
import type { ConversationSeed, MockConversation, MockLead } from '../mocks.types';
import { sourceName } from './lead-labels.data';
import { noteCustomerReply } from './lead-profile.data';
import { LEADS } from './leads.data';
import { RECORDING_URL } from './recording.data';
import { DEALERSHIP, USERS } from './users.data';

export const CONVERSATION_COUNTS: ConversationList['counts'] = {
  all: 132,
  unread: 12,
  mine: 28,
  open: 132,
  closed: 28,
};

const SEEDS: ConversationSeed[] = [
  {
    name: 'Michael Smith',
    channel: 'sms',
    last_message: "I'm working today. Can I come in tomorrow around 5?",
    at: december(8, '10:12'),
    unread_count: 2,
  },
  {
    name: 'Sarah Wilson',
    channel: 'whatsapp',
    last_message: 'Is the RAV4 still available?',
    at: december(8, '09:58'),
    unread_count: 1,
  },
  {
    name: 'James Brown',
    channel: 'facebook',
    last_message: 'What are the lease options on the Tucson?',
    at: december(8, '09:41'),
    unread_count: 3,
  },
  {
    name: 'Daniel Lee',
    channel: 'call',
    last_message: 'Incoming call',
    at: december(8, '09:30'),
    unread_count: 0,
  },
  {
    name: 'Aman Kaur',
    channel: 'instagram',
    last_message: 'Love the red one! Can you send more photos?',
    at: december(8, '09:12'),
    unread_count: 1,
  },
  {
    name: 'Ryan Patel',
    channel: 'email',
    last_message: 'Thanks for the quote, I will review it tonight.',
    at: december(7, '18:45'),
    unread_count: 0,
  },
  {
    name: 'Lisa Tran',
    channel: 'sms',
    last_message: 'Can we move the appointment to Friday?',
    at: december(7, '17:20'),
    unread_count: 2,
  },
  {
    name: 'Chris Martin',
    channel: 'whatsapp',
    last_message: 'See you at the showroom.',
    at: december(7, '15:05'),
    unread_count: 0,
  },
  {
    name: 'Barbara Jones',
    channel: 'email',
    last_message: 'Confirming my visit at 2 PM.',
    at: december(7, '12:30'),
    unread_count: 0,
  },
  {
    name: 'Robert Patel',
    channel: 'sms',
    last_message: 'Let me talk to my wife and get back to you.',
    at: december(6, '16:10'),
    unread_count: 0,
  },
];

const conversationIdOf = (leadId: string): string => leadId.replace('lead', 'conversation');

const leadByName = (name: string): MockLead => {
  const lead = LEADS.find((item) => item.name === name);
  if (!lead) throw new Error(`There is no lead named ${name}`);
  return lead;
};

/** The last talks of the list were finished by the salesperson. */
const CLOSED_FROM = SEEDS.length - 2;

export const CONVERSATIONS: MockConversation[] = SEEDS.map(({ at, ...seed }, index) => {
  const lead = leadByName(seed.name);
  return {
    ...seed,
    id: conversationIdOf(lead.id),
    lead_id: lead.id,
    source: sourceName(lead.source_id),
    campaign: lead.campaign_id,
    last_message_at: at,
    owner_id: lead.owner?.id,
    is_closed: index >= CLOSED_FROM,
  };
});

for (const { lead_id: leadId } of CONVERSATIONS) noteCustomerReply(leadId);

const MICHAEL_TIMELINE: TimelineEvent[] = [
  {
    id: 'event-1',
    type: 'system',
    title: 'New lead received',
    description: 'Website inquiry • Meta Ads • December Finance Campaign',
    at: december(8, '10:02'),
  },
  {
    id: 'event-2',
    type: 'message',
    direction: 'outgoing',
    channel: 'sms',
    author: USERS.devin.name,
    text: 'Hi Michael, thanks for your inquiry. Are you available to come in and take the Civic for a test drive today?',
    attachments: [],
    status: 'read',
    at: december(8, '10:05'),
  },
  {
    id: 'event-3',
    type: 'message',
    direction: 'incoming',
    channel: 'sms',
    author: 'Michael Smith',
    text: "I'm working today. Can I come in tomorrow around 5?",
    attachments: [],
    status: 'read',
    at: december(8, '10:12'),
  },
  {
    id: 'event-4',
    type: 'call',
    direction: 'outgoing',
    agent: 'Sam (BDC)',
    outcome: 'Connected',
    duration_seconds: 154,
    recording_url: RECORDING_URL,
    at: december(8, '10:18'),
  },
  {
    id: 'event-5',
    type: 'appointment',
    starts_at: december(9, '17:00'),
    purpose: 'Test Drive',
    booked_by: USERS.sam.name,
    at: december(8, '10:21'),
  },
];

const timelines = new Map<string, TimelineEvent[]>();

const buildTimeline = (conversationId: string): TimelineEvent[] => {
  const lead = LEADS.find(({ id }) => conversationIdOf(id) === conversationId);
  const conversation = CONVERSATIONS.find(({ id }) => id === conversationId);
  if (!lead) return [];

  const events: TimelineEvent[] = [
    {
      id: 'event-1',
      type: 'system',
      title: 'New lead received',
      description: [sourceName(lead.source_id), lead.campaign_id].filter(Boolean).join(' • '),
      at: conversation ? december(1, '11:00') : activityAt(lead),
    },
  ];
  if (!conversation) return events;

  const { channel, last_message: lastMessage, last_message_at: at } = conversation;
  const ownerName = lead.owner?.name ?? DEALERSHIP;
  if (channel === 'call') {
    events.push({
      id: 'event-2',
      type: 'call',
      direction: 'incoming',
      agent: ownerName,
      outcome: 'Connected',
      duration_seconds: 192,
      recording_url: RECORDING_URL,
      at,
    });
  } else {
    events.push(
      {
        id: 'event-2',
        type: 'message',
        direction: 'outgoing',
        channel,
        author: ownerName,
        text: `Hi ${lead.name.split(' ')[0]}, thanks for reaching out to Cardora Brampton. How can I help?`,
        attachments: [],
        status: 'read',
        at: december(6, '11:30'),
      },
      {
        id: 'event-3',
        type: 'message',
        direction: 'incoming',
        channel,
        author: lead.name,
        text: lastMessage,
        attachments: [],
        status: 'read',
        at,
      },
    );
  }
  return events;
};

/** The lead of a conversation, for its notes. */
export const leadIdOf = (conversationId: string): string | undefined =>
  LEADS.find(({ id }) => conversationIdOf(id) === conversationId)?.id;

/** Built when a conversation is opened for the first time; sent messages are added to it. */
export const getTimeline = (conversationId: string): TimelineEvent[] => {
  const existing = timelines.get(conversationId);
  if (existing) return existing;
  const timeline =
    conversationId === 'conversation-1' ? MICHAEL_TIMELINE : buildTimeline(conversationId);
  timelines.set(conversationId, timeline);
  return timeline;
};
