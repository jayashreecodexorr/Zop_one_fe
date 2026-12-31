import { baseApi } from '@/services/base-api';
import type {
  ConversationList,
  ConversationListArgs,
  MessageEvent,
  MessageList,
  MessageListArgs,
  MessageTemplate,
  SendMessageArgs,
} from './conversations.types';
import { CONVERSATION_PAGE_SIZE } from './conversations.constants';

const messagesPath = (conversationId: string): string =>
  `/conversations/${encodeURIComponent(conversationId)}/messages`;

const conversationsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getConversations: build.query<ConversationList, ConversationListArgs>({
      query: (params) => ({
        url: '/conversations',
        params: { ...params, page: 1, limit: CONVERSATION_PAGE_SIZE },
      }),
      providesTags: ['Conversation'],
    }),
    getMessages: build.query<MessageList, MessageListArgs>({
      query: ({ conversation_id: conversationId, channel }) => ({
        url: messagesPath(conversationId),
        params: { channel, page: 1, limit: CONVERSATION_PAGE_SIZE },
      }),
      providesTags: (_result, _error, { conversation_id: conversationId }) => [
        { type: 'Message', id: conversationId },
      ],
    }),
    sendMessage: build.mutation<MessageEvent, SendMessageArgs>({
      query: ({ conversation_id: conversationId, send_as: sendAs, ...message }) => {
        const body = new FormData();
        body.append('channel', message.channel);
        body.append('text', message.text);
        if (message.channel === 'email') body.append('subject', message.subject);
        body.append('send_as', sendAs);
        for (const { id } of message.vehicles) body.append('vehicle_ids', id);
        for (const file of message.files) body.append('files', file);
        return { url: messagesPath(conversationId), method: 'POST', body };
      },
      invalidatesTags: (result, _error, { conversation_id: conversationId }) =>
        result ? ['Conversation', { type: 'Message', id: conversationId }] : [],
    }),
    getMessageTemplates: build.query<MessageTemplate[], void>({
      query: () => '/message-templates',
    }),
  }),
});

export const {
  useGetConversationsQuery,
  useGetMessagesQuery,
  useSendMessageMutation,
  useGetMessageTemplatesQuery,
} = conversationsApi;
