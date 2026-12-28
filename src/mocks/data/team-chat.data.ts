import type { UserSummary } from '@/shared/types/user.types';
import type { ChatChannel, ChatMessage } from '@/modules/team-chat';
import type { ChannelMeta } from '../team-chat.types';
import { dayFromToday } from '../mock-utils';
import { LEADS } from './leads.data';
import { USERS } from './users.data';

export const leadIdOf = (name: string): string =>
  LEADS.find((lead) => lead.name === name)?.id ?? '';

/** Who is online in the demo. */
export const ONLINE = new Set([USERS.harpreet.id, USERS.priya.id, USERS.sam.id, USERS.devin.id]);

const channel = (
  id: string,
  description: string,
  memberCount: number,
  unread = 0,
): ChatChannel => ({
  id,
  kind: 'channel',
  name: id,
  unread,
  person: null,
  is_online: false,
  description,
  member_count: memberCount,
  is_muted: false,
});

const direct = (person: ChatChannel['person'] & object): ChatChannel => ({
  id: `dm-${person.id}`,
  kind: 'direct',
  name: person.name,
  unread: 0,
  person,
  is_online: ONLINE.has(person.id),
  description: '',
  member_count: 2,
  is_muted: false,
});

export const CHANNELS: ChatChannel[] = [
  channel('brampton-sales', 'Sales team at Cardora Brampton', 6, 3),
  channel('bdc-team', 'Lead follow-up and the BDC queue', 3),
  channel('managers', 'Targets, desking and approvals', 2),
  channel('deliveries', 'Vehicles getting ready for customers', 4, 1),
  direct(USERS.priya),
  direct(USERS.sam),
  direct(USERS.laura),
];

const ids = (...users: UserSummary[]) => users.map(({ id }) => id);

/** Members, roles and who is typing, by channel. */
export const CHANNEL_META: Record<string, ChannelMeta> = {
  'brampton-sales': {
    created_by: USERS.priya,
    created_at: dayFromToday(-90, '09:00'),
    member_ids: ids(USERS.priya, USERS.harpreet, USERS.devin, USERS.laura, USERS.vivek, USERS.sam),
    adminIds: ids(USERS.harpreet),
    typingIds: ids(USERS.priya),
  },
  'bdc-team': {
    created_by: USERS.sam,
    created_at: dayFromToday(-60, '09:00'),
    member_ids: ids(USERS.sam, USERS.priya, USERS.harpreet),
    adminIds: [],
    typingIds: [],
  },
  managers: {
    created_by: USERS.harpreet,
    created_at: dayFromToday(-120, '09:00'),
    member_ids: ids(USERS.harpreet, USERS.priya),
    adminIds: [],
    typingIds: [],
  },
  deliveries: {
    created_by: USERS.vivek,
    created_at: dayFromToday(-30, '09:00'),
    member_ids: ids(USERS.vivek, USERS.priya, USERS.harpreet, USERS.devin),
    adminIds: [],
    typingIds: [],
  },
};

const today = (time: string) => dayFromToday(0, time);

export const CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'chat-1',
    channel_id: 'brampton-sales',
    attachments: [],
    reactions: [{ emoji: '🔥', count: 4, is_mine: false }],
    reply_count: 0,
    is_pinned: true,
    status: 'read',
    author: USERS.priya,
    text: "Morning team! We're at 31 sold this month, 29 to go. Let's push the Numbers column today.",
    sent_at: today('08:45'),
    lead: null,
  },
  {
    id: 'chat-2',
    channel_id: 'brampton-sales',
    attachments: [],
    reactions: [],
    reply_count: 2,
    is_pinned: false,
    status: 'read',
    author: USERS.laura,
    text: '@Devin can you cover my 3:00 finance meeting if James Kaur runs late?',
    sent_at: today('09:10'),
    lead: null,
  },
  {
    id: 'chat-3',
    channel_id: 'brampton-sales',
    attachments: [],
    reactions: [],
    reply_count: 0,
    is_pinned: false,
    status: 'read',
    author: USERS.devin,
    text: 'Sure. Raj is close too, sending him the final numbers now.',
    sent_at: today('09:12'),
    lead: {
      lead_id: leadIdOf('Raj Singh'),
      name: 'Raj Singh',
      vehicle: '2023 Jeep Wrangler',
      stage: 'Numbers',
      amount: 42995,
    },
  },
  {
    id: 'chat-4',
    channel_id: 'brampton-sales',
    attachments: [],
    reactions: [
      { emoji: '🎉', count: 3, is_mine: true },
      { emoji: '👍', count: 2, is_mine: false },
    ],
    reply_count: 0,
    is_pinned: false,
    status: 'read',
    author: USERS.sam,
    text: 'Booked 2 test drives for this afternoon from the BDC queue 🎉',
    sent_at: today('09:30'),
    lead: null,
  },
  {
    id: 'chat-own-1',
    channel_id: 'brampton-sales',
    attachments: [],
    reactions: [],
    reply_count: 0,
    is_pinned: false,
    status: 'delivered',
    author: USERS.harpreet,
    text: 'Nice work everyone. Lunch is on me if we hit 35 by Friday.',
    sent_at: today('09:34'),
    lead: null,
  },
  {
    id: 'chat-5',
    channel_id: 'deliveries',
    attachments: [],
    reactions: [],
    reply_count: 0,
    is_pinned: false,
    status: 'read',
    author: USERS.vivek,
    text: "Nina Fernandes' Telluride is detailed and ready for 11:00.",
    sent_at: today('08:30'),
    lead: null,
  },
  {
    id: 'chat-6',
    channel_id: 'bdc-team',
    attachments: [],
    reactions: [],
    reply_count: 0,
    is_pinned: false,
    status: 'read',
    author: USERS.sam,
    text: 'Queue is at 9 this morning. Anthony Russo first, he wrote an hour ago.',
    sent_at: today('08:15'),
    lead: null,
  },
];

/** Answers in a thread, by the message they answer. */
export const REPLIES: Record<string, ChatMessage[]> = {
  'chat-2': [
    {
      id: 'reply-1',
      channel_id: 'brampton-sales',
      author: USERS.devin,
      text: 'Yes, I can take it. Send me his file.',
      sent_at: today('09:11'),
      lead: null,
      attachments: [],
      reactions: [],
      reply_count: 0,
      is_pinned: false,
      status: 'read',
    },
    {
      id: 'reply-2',
      channel_id: 'brampton-sales',
      author: USERS.laura,
      text: 'Thanks @Devin, sent it to your inbox.',
      sent_at: today('09:14'),
      lead: null,
      attachments: [],
      reactions: [],
      reply_count: 0,
      is_pinned: false,
      status: 'read',
    },
  ],
};
