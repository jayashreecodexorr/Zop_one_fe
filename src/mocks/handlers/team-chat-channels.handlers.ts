import { http } from 'msw';
import type { ChannelDetail, ChatChannel, CreateChannelDto, ReactDto } from '@/modules/team-chat';
import { localDateTime } from '@/shared/utils/format-date';
import { MEMBERS } from '../data/settings.data';
import { CHANNEL_META, CHANNELS, CHAT_MESSAGES, ONLINE, REPLIES } from '../data/team-chat.data';
import { crmUserOf } from '../data/users.data';
import { apiUrl, created, failure, notFound, success } from '../mock-utils';
import type { IdParams } from '../mocks.types';

const CHANNEL_URL = apiUrl('/team-chat/channels/:id');

const userOf = (id: string) => MEMBERS.find(({ user }) => user.id === id)?.user;

/** The details panel of a channel, built from its messages and members. */
const detailOf = (channel: ChatChannel): ChannelDetail | undefined => {
  const meta = CHANNEL_META[channel.id];
  if (!meta) return undefined;
  const messages = CHAT_MESSAGES.filter(({ channel_id: channelId }) => channelId === channel.id);
  const leads = messages.flatMap(({ lead }) => (lead ? [lead] : [])).reverse();
  return {
    ...channel,
    member_count: meta.member_ids.length,
    created_by: meta.created_by,
    created_at: meta.created_at,
    members: meta.member_ids.flatMap((id) => {
      const user = userOf(id);
      if (!user) return [];
      const role =
        id === meta.created_by.id ? 'owner' : meta.adminIds.includes(id) ? 'admin' : 'member';
      return [{ user, is_online: ONLINE.has(id), role }];
    }),
    pinned: messages.filter(({ is_pinned: isPinned }) => isPinned),
    leads: leads
      .filter(
        (lead, index) =>
          leads.findIndex(({ lead_id: leadId }) => leadId === lead.lead_id) === index,
      )
      .map(({ lead_id: leadId, name, stage }) => ({ lead_id: leadId, name, stage })),
    typing: meta.typingIds.flatMap((id) => userOf(id) ?? []),
  };
};

const channelOf = (id: string) => CHANNELS.find((channel) => channel.id === id);

export const teamChatChannelsHandlers = [
  http.get<IdParams>(CHANNEL_URL, ({ params }) => {
    const channel = channelOf(params.id);
    const detail = channel && detailOf(channel);
    return detail ? success(detail) : notFound();
  }),
  // Everyone active the user can message, except themselves
  http.get(apiUrl('/team-chat/people'), ({ request }) => {
    const me = crmUserOf(request).id;
    return success(
      MEMBERS.filter(({ user, status }) => user.id !== me && status === 'active').map(
        ({ user }) => ({ user, is_online: ONLINE.has(user.id) }),
      ),
    );
  }),
  http.get<IdParams>(apiUrl('/team-chat/messages/:id/replies'), ({ params }) =>
    success(REPLIES[params.id] ?? []),
  ),
  http.post<IdParams, ReactDto>(
    apiUrl('/team-chat/messages/:id/reactions'),
    async ({ params, request }) => {
      const message = CHAT_MESSAGES.find(({ id }) => id === params.id);
      if (!message) return notFound();
      const { emoji } = await request.json();
      const found = message.reactions.find((reaction) => reaction.emoji === emoji);
      if (!found) message.reactions.push({ emoji, count: 1, is_mine: true });
      else {
        found.count += found.is_mine ? -1 : 1;
        found.is_mine = !found.is_mine;
        if (found.count === 0) message.reactions.splice(message.reactions.indexOf(found), 1);
      }
      return success(message);
    },
  ),
  http.post<never, CreateChannelDto>(apiUrl('/team-chat/channels'), async ({ request }) => {
    const { name, description, member_ids: memberIds } = await request.json();
    const id = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    if (!id) return failure('VALIDATION_FAILED', 'Enter a channel name');
    if (channelOf(id)) return failure('ALREADY_EXISTS', 'A channel with this name exists');
    const user = crmUserOf(request);
    const members = [user.id, ...memberIds.filter((memberId) => memberId !== user.id)];
    const channel: ChatChannel = {
      id,
      kind: 'channel',
      name: id,
      unread: 0,
      person: null,
      is_online: false,
      description,
      member_count: members.length,
      is_muted: false,
    };
    CHANNELS.splice(
      CHANNELS.findIndex(({ kind }) => kind === 'direct'),
      0,
      channel,
    );
    CHANNEL_META[id] = {
      created_by: { id: user.id, name: user.name, title: user.role_name },
      created_at: localDateTime(new Date()),
      member_ids: members,
      adminIds: [],
      typingIds: [],
    };
    return created(channel, 'Channel created');
  }),
];
