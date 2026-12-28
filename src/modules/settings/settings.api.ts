import { baseApi } from '@/services/base-api';
import type {
  CreateRoleDto,
  DealershipProfile,
  DisableMemberArgs,
  InviteUserDto,
  ReassignLeadsArgs,
  ReassignResult,
  Team,
  TeamDto,
  UpdateTeamArgs,
  SettingsRole,
  TeamList,
  TeamMember,
  UpdateRoleArgs,
  UpdateMemberArgs,
} from './settings.types';

const memberUrl = (id: string): string => `/settings/team/${encodeURIComponent(id)}`;

const settingsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getTeam: build.query<TeamList, void>({
      query: () => '/settings/team',
      providesTags: ['Team', 'Role'],
    }),
    inviteUser: build.mutation<TeamMember, InviteUserDto>({
      query: (body) => ({ url: '/settings/team/invites', method: 'POST', body }),
      invalidatesTags: (result) => (result ? ['Team'] : []),
    }),
    updateMember: build.mutation<TeamMember, UpdateMemberArgs>({
      query: ({ id, ...body }) => ({
        url: `/settings/team/${encodeURIComponent(id)}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (result) => (result ? ['Team'] : []),
    }),
    resendInvite: build.mutation<TeamMember, string>({
      query: (id) => ({ url: `/settings/team/${encodeURIComponent(id)}/resend`, method: 'POST' }),
    }),
    /** Stops the sign-in of the member at once; leads and activity stay, open leads can move. */
    disableMember: build.mutation<TeamMember, DisableMemberArgs>({
      query: ({ id, ...body }) => ({ url: `${memberUrl(id)}/disable`, method: 'POST', body }),
      invalidatesTags: (result) => (result ? ['Team', 'LeadList'] : []),
    }),
    /** Takes back an invite that was not accepted yet; the person is removed. */
    cancelInvite: build.mutation<null, string>({
      query: (id) => ({ url: `${memberUrl(id)}/invite`, method: 'DELETE' }),
      invalidatesTags: ['Team'],
    }),
    reassignLeads: build.mutation<ReassignResult, ReassignLeadsArgs>({
      query: ({ id, ...body }) => ({
        url: `${memberUrl(id)}/reassign-leads`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (result) => (result ? ['Team', 'LeadList'] : []),
    }),
    createTeam: build.mutation<Team, TeamDto>({
      query: (body) => ({ url: '/settings/teams', method: 'POST', body }),
      invalidatesTags: (result) => (result ? ['Team'] : []),
    }),
    updateTeam: build.mutation<Team, UpdateTeamArgs>({
      query: ({ id, ...body }) => ({
        url: `/settings/teams/${encodeURIComponent(id)}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (result) => (result ? ['Team'] : []),
    }),
    enableMember: build.mutation<TeamMember, string>({
      query: (id) => ({ url: `/settings/team/${encodeURIComponent(id)}/enable`, method: 'POST' }),
      invalidatesTags: (result) => (result ? ['Team'] : []),
    }),
    getRoles: build.query<SettingsRole[], void>({
      query: () => '/settings/roles',
      providesTags: ['Role'],
    }),
    createRole: build.mutation<SettingsRole, CreateRoleDto>({
      query: (body) => ({ url: '/settings/roles', method: 'POST', body }),
      invalidatesTags: (result) => (result ? ['Role'] : []),
    }),
    /** Members with this role get the new permissions on their next request. */
    updateRole: build.mutation<SettingsRole, UpdateRoleArgs>({
      query: ({ id, ...body }) => ({
        url: `/settings/roles/${encodeURIComponent(id)}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (result) => (result ? ['Role'] : []),
    }),
    getDealershipProfile: build.query<DealershipProfile, void>({
      query: () => '/settings/profile',
    }),
  }),
});

export const {
  useGetTeamQuery,
  useInviteUserMutation,
  useUpdateMemberMutation,
  useResendInviteMutation,
  useDisableMemberMutation,
  useCancelInviteMutation,
  useReassignLeadsMutation,
  useCreateTeamMutation,
  useUpdateTeamMutation,
  useEnableMemberMutation,
  useGetRolesQuery,
  useCreateRoleMutation,
  useUpdateRoleMutation,
  useGetDealershipProfileQuery,
} = settingsApi;
