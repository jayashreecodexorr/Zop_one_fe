import { http } from 'msw';
import { vehicleName } from '@/modules/inventory';
import { CHANNEL_LABELS } from '@/shared/constants/channels.constants';
import { logLead, previewOf } from '../data/lead-activity.data';
import type {
  ConversationList,
  ConversationStateDto,
  MessageEvent,
  NoteEvent,
  TimelineEvent,
} from '@/modules/conversations';
import { MESSAGE_CHANNEL_OPTIONS } from '@/shared/constants/channels.constants';
import {
  CONVERSATION_COUNTS,
  CONVERSATIONS,
  getTimeline,
  leadIdOf,
} from '../data/conversations.data';
import { NOTES } from '../data/lead-notes.data';
import { INVENTORY } from '../data/vehicles.data';
import { crmUserOf } from '../data/users.data';
import { apiUrl, failure, notFound, paginate, success } from '../mock-utils';
import type { IdParams, MockConversation } from '../mocks.types';

const isInTab = (
  conversation: MockConversation,
  tab: string | null,
  userId: string,
  owner: string | null,
): boolean => {
  switch (tab) {
    case 'unread':
      return conversation.unread_count > 0;
    case 'mine':
      return conversation.owner_id === userId;
    case 'assigned':
      return conversation.owner_id === owner;
    default:
      return true;
  }
};

/** The notes of the lead show in its conversation, by time, with the note's id. */
const timelineOf = (conversationId: string): TimelineEvent[] => {
  const leadId = leadIdOf(conversationId);
  const notes = NOTES.filter((note) => note.lead_id === leadId).map(
    ({ id, author, body: text, is_pinned: isPinned, at }): NoteEvent => ({
      id,
      type: 'note',
      author,
      text,
      is_pinned: isPinned,
      at,
    }),
  );
  return [...getTimeline(conversationId), ...notes].sort((first, second) =>
    first.at.localeCompare(second.at),
  );
};

const isOnChannel = (event: TimelineEvent, channel: string | null): boolean => {
  if (channel === null) return true;
  return event.type === 'message' ? event.channel === channel : event.type === channel;
};

export const conversationsHandlers = [
  http.get(apiUrl('/conversations'), ({ request }) => {
    const params = new URL(request.url).searchParams;
    const search = params.get('search')?.toLowerCase() ?? '';
    const channel = params.get('channel');
    const user = crmUserOf(request);
    const isClosed = params.get('state') === 'closed';
    const items = CONVERSATIONS.filter(
      (conversation) =>
        conversation.is_closed === isClosed &&
        isInTab(conversation, params.get('tab'), user.id, params.get('owner')) &&
        (channel === null || conversation.channel === channel) &&
        `${conversation.name} ${conversation.last_message}`.toLowerCase().includes(search),
    );
    const list: ConversationList = { ...paginate(items, params), counts: CONVERSATION_COUNTS };
    return success(list);
  }),
  http.patch<IdParams, ConversationStateDto>(
    apiUrl('/conversations/:id'),
    async ({ params, request }) => {
      const conversation = CONVERSATIONS.find(({ id }) => id === params.id);
      if (!conversation) return notFound();
      const { is_closed: isClosed } = await request.json();
      conversation.is_closed = isClosed;
      logLead(
        conversation.lead_id,
        request,
        isClosed ? 'conversation_closed' : 'conversation_reopened',
      );
      return success(conversation, isClosed ? 'Conversation closed' : 'Conversation opened');
    },
  ),
  http.get<IdParams>(apiUrl('/conversations/:id/messages'), ({ params, request }) => {
    const search = new URL(request.url).searchParams;
    const channel = search.get('channel');
    const items = timelineOf(params.id).filter((event) => isOnChannel(event, channel));
    return success(paginate(items, search));
  }),
  http.post<IdParams>(apiUrl('/conversations/:id/messages'), async ({ params, request }) => {
    const form = await request.formData();
    const textField = form.get('text');
    const text = typeof textField === 'string' ? textField.trim() : '';
    const files = form.getAll('files').filter((value) => value instanceof File);
    const channel = MESSAGE_CHANNEL_OPTIONS.find(
      ({ value }) => value === form.get('channel'),
    )?.value;
    const vehicleIds = form.getAll('vehicle_ids');
    const vehicles = INVENTORY.filter(({ id }) => vehicleIds.includes(id)).map((vehicle) => ({
      id: vehicle.id,
      name: vehicleName(vehicle),
      price: vehicle.advertised_price,
      image_url: vehicle.image_url || null,
    }));
    const subject = form.get('subject');
    if (!channel) return failure('VALIDATION_FAILED', 'Unknown channel');
    if (!text && files.length === 0 && vehicles.length === 0) {
      return failure('VALIDATION_FAILED', 'The message is empty');
    }
    const user = crmUserOf(request);
    const message: MessageEvent = {
      id: crypto.randomUUID(),
      type: 'message',
      direction: 'outgoing',
      author: form.get('send_as') === 'dealership' ? (user.tenant?.name ?? user.name) : user.name,
      at: new Date().toISOString(),
      status: 'sent',
      channel,
      subject: typeof subject === 'string' && subject.trim() ? subject.trim() : null,
      text,
      vehicles,
      attachments: files.map((file) => ({
        id: crypto.randomUUID(),
        name: file.name,
        mime_type: file.type,
        size: file.size,
        url: URL.createObjectURL(file),
      })),
    };
    getTimeline(params.id).push(message);
    const preview = text || [...vehicles, ...files].map(({ name }) => name).join(', ');
    logLead(
      leadIdOf(params.id),
      request,
      'message_sent',
      `${CHANNEL_LABELS[channel]}: ${previewOf(preview)}`,
    );
    const conversation = CONVERSATIONS.find(({ id }) => id === params.id);
    if (conversation) {
      Object.assign(conversation, {
        last_message: preview,
        last_message_at: message.at,
        channel,
        unread_count: 0,
      });
    }
    return success(message, 'Sent');
  }),
];
