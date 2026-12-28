import { http } from 'msw';
import { JOURNEY_STEPS } from '@/modules/leads';
import type {
  ChatChannel,
  ChatMessage,
  NotificationKind,
  OpenDirectDto,
} from '@/modules/team-chat';
import { localDateTime } from '@/shared/utils/format-date';
import { NOTIFICATIONS } from '../data/notifications.data';
import { CHANNELS, CHAT_MESSAGES, ONLINE } from '../data/team-chat.data';
import { LEADS } from '../data/leads.data';
import { MEMBERS } from '../data/settings.data';
import { crmUserOf } from '../data/users.data';
import { apiUrl, created, failure, notFound, success } from '../mock-utils';
import type { IdParams } from '../mocks.types';

const LEAD_KINDS: readonly NotificationKind[] = [
  'lead_assigned',
  'sms_reply',
  'deal_created',
  'appointment_confirmed',
];

export const teamChatHandlers = [
  http.get(apiUrl('/team-chat/channels'), () => success(CHANNELS)),
  http.get<IdParams>(apiUrl('/team-chat/channels/:id/messages'), ({ params }) => {
    const channel = CHANNELS.find(({ id }) => id === params.id);
    if (!channel) return notFound();
    channel.unread = 0;
    return success(CHAT_MESSAGES.filter(({ channel_id: channelId }) => channelId === params.id));
  }),
  http.post<IdParams>(apiUrl('/team-chat/channels/:id/messages'), async ({ params, request }) => {
    const form = await request.formData();
    const field = form.get('text');
    const text = typeof field === 'string' ? field.trim() : '';
    const files = form.getAll('files').filter((value) => value instanceof File);
    const leadField = form.get('lead_id');
    const shared = LEADS.find(({ id }) => id === leadField);
    if (leadField && !shared) return failure('VALIDATION_FAILED', 'Unknown lead');
    if (!text && files.length === 0 && !shared)
      return failure('VALIDATION_FAILED', 'Write a message, add a file or share a lead');
    if (files.length > 5) return failure('VALIDATION_FAILED', 'Up to 5 files in one message');
    if (files.some(({ size }) => size > 10 * 1024 * 1024)) {
      return failure('VALIDATION_FAILED', 'A file is larger than 10 MB');
    }
    const user = crmUserOf(request);
    const message: ChatMessage = {
      id: `chat-${CHAT_MESSAGES.length + 1}`,
      channel_id: params.id,
      author: { id: user.id, name: user.name, title: user.role_name },
      text,
      sent_at: localDateTime(new Date()),
      lead: shared
        ? {
            lead_id: shared.id,
            name: shared.name,
            vehicle: shared.vehicles[0] ?? '',
            stage: JOURNEY_STEPS.find(({ value }) => value === shared.journey_stage)?.label ?? '',
            amount: null,
          }
        : null,
      reactions: [],
      reply_count: 0,
      is_pinned: false,
      status: 'sent',
      // The real backend stores the files and sends their links
      attachments: files.map((file, index) => ({
        id: `chat-file-${CHAT_MESSAGES.length + 1}-${index}`,
        name: file.name,
        mime_type: file.type,
        size: file.size,
        url: URL.createObjectURL(file),
      })),
    };
    CHAT_MESSAGES.push(message);
    return created(message, 'Sent');
  }),
  // The direct chat with a member; made the first time
  http.post<never, OpenDirectDto>(apiUrl('/team-chat/direct'), async ({ request }) => {
    const { user_id: userId } = await request.json();
    if (userId === crmUserOf(request).id) {
      return failure('VALIDATION_FAILED', 'You cannot message yourself');
    }
    const member = MEMBERS.find(({ user }) => user.id === userId);
    if (!member) return notFound();
    if (member.status !== 'active') {
      return failure('INVALID_STATE', 'Only active members can get messages');
    }
    const found = CHANNELS.find(({ kind, person }) => kind === 'direct' && person?.id === userId);
    if (found) return success(found);
    const channel: ChatChannel = {
      id: `dm-${userId}`,
      kind: 'direct',
      name: member.user.name,
      unread: 0,
      person: member.user,
      is_online: ONLINE.has(userId),
      description: '',
      member_count: 2,
      is_muted: false,
    };
    CHANNELS.push(channel);
    return created(channel, 'Chat opened');
  }),
  http.get(apiUrl('/notifications'), ({ request }) => {
    const filter = new URL(request.url).searchParams.get('filter');
    const items = NOTIFICATIONS.filter(({ kind }) => {
      if (filter === 'mentions') return kind === 'mention';
      if (filter === 'leads') return LEAD_KINDS.includes(kind);
      return true;
    });
    return success({
      items,
      unread: NOTIFICATIONS.filter(({ is_read: isRead }) => !isRead).length,
    });
  }),
  http.post(apiUrl('/notifications/read-all'), () => {
    NOTIFICATIONS.forEach((item) => {
      item.is_read = true;
    });
    return success(null, 'All read');
  }),
];
