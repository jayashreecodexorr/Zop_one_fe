import { baseApi } from '@/services/base-api';
import type {
  ChannelDetail,
  ChatChannel,
  ChatMessage,
  ChatPerson,
  CreateChannelDto,
  ReactArgs,
  NotificationFilter,
  NotificationList,
  OpenDirectDto,
  SendChatArgs,
} from './team-chat.types';

const CHANNEL_LIST = { type: 'Chat', id: 'LIST' } as const;
const channelUrl = (id: string): string => `/team-chat/channels/${encodeURIComponent(id)}`;

const teamChatApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getChannels: build.query<ChatChannel[], void>({
      query: () => '/team-chat/channels',
      providesTags: [CHANNEL_LIST],
    }),
    /** Opening a channel marks its messages as read. */
    getChatMessages: build.query<ChatMessage[], string>({
      query: (channelId) => `/team-chat/channels/${encodeURIComponent(channelId)}/messages`,
      providesTags: (_result, _error, channelId) => [{ type: 'Chat', id: channelId }],
      async onQueryStarted(_channelId, { dispatch, queryFulfilled }) {
        await queryFulfilled;
        // The unread counts of the channels change
        dispatch(teamChatApi.util.invalidateTags([CHANNEL_LIST]));
      },
    }),
    sendChatMessage: build.mutation<ChatMessage, SendChatArgs>({
      query: ({ channel_id: channelId, text, files, lead_id: leadId }) => {
        const body = new FormData();
        body.append('text', text);
        if (leadId) body.append('lead_id', leadId);
        for (const file of files) body.append('files', file);
        return {
          url: `/team-chat/channels/${encodeURIComponent(channelId)}/messages`,
          method: 'POST',
          body,
        };
      },
      invalidatesTags: (result, _error, { channel_id: channelId }) =>
        result ? [{ type: 'Chat', id: channelId }] : [],
    }),
    getChannel: build.query<ChannelDetail, string>({
      query: channelUrl,
      providesTags: (_result, _error, id) => [{ type: 'Chat', id }],
    }),
    getChatPeople: build.query<ChatPerson[], void>({
      query: () => '/team-chat/people',
    }),
    getReplies: build.query<ChatMessage[], string>({
      query: (messageId) => `/team-chat/messages/${encodeURIComponent(messageId)}/replies`,
    }),
    react: build.mutation<ChatMessage, ReactArgs>({
      query: ({ message_id: messageId, emoji }) => ({
        url: `/team-chat/messages/${encodeURIComponent(messageId)}/reactions`,
        method: 'POST',
        body: { emoji },
      }),
      invalidatesTags: (result, _error, { channel_id: channelId }) =>
        result ? [{ type: 'Chat', id: channelId }] : [],
    }),
    createChannel: build.mutation<ChatChannel, CreateChannelDto>({
      query: (body) => ({ url: '/team-chat/channels', method: 'POST', body }),
      invalidatesTags: (result) => (result ? [CHANNEL_LIST] : []),
    }),
    openDirectChat: build.mutation<ChatChannel, OpenDirectDto>({
      query: (body) => ({ url: '/team-chat/direct', method: 'POST', body }),
      invalidatesTags: (result) => (result ? [CHANNEL_LIST] : []),
    }),
    getNotifications: build.query<NotificationList, NotificationFilter>({
      query: (filter) => ({ url: '/notifications', params: { filter } }),
      providesTags: ['Notification'],
    }),
    markAllRead: build.mutation<null, void>({
      query: () => ({ url: '/notifications/read-all', method: 'POST' }),
      invalidatesTags: ['Notification'],
    }),
  }),
});

export const {
  useGetChannelsQuery,
  useGetChatMessagesQuery,
  useSendChatMessageMutation,
  useOpenDirectChatMutation,
  useGetChannelQuery,
  useGetChatPeopleQuery,
  useGetRepliesQuery,
  useReactMutation,
  useCreateChannelMutation,
  useGetNotificationsQuery,
  useMarkAllReadMutation,
} = teamChatApi;
