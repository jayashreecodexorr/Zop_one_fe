import type { UpdateLeadDto } from '@/modules/leads';
import { BY_LOCATION, baseApi } from '@/services/base-api';
import { JOURNEY_STAGE_OF } from './opportunities.constants';
import type {
  LostOpportunity,
  MoveStageArgs,
  OpportunityArgs,
  OpportunityBoard,
} from './opportunities.types';
import { movedCard } from './opportunities.utils';

const opportunitiesApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getOpportunities: build.query<OpportunityBoard, OpportunityArgs>({
      extraOptions: BY_LOCATION,
      query: (params) => ({ url: '/opportunities', params }),
      providesTags: ['Opportunity', 'LeadList'],
    }),
    getLostOpportunities: build.query<LostOpportunity[], void>({
      extraOptions: BY_LOCATION,
      query: () => '/opportunities/lost',
      providesTags: ['Opportunity', 'LeadList'],
    }),
    /** The card moves at once and goes back if the API refuses. */
    moveStage: build.mutation<null, MoveStageArgs>({
      query: ({ id, stage }) => ({
        url: `/leads/${encodeURIComponent(id)}`,
        method: 'PATCH',
        body: { journey_stage: JOURNEY_STAGE_OF[stage] } satisfies UpdateLeadDto,
      }),
      async onQueryStarted({ id, stage, board }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          opportunitiesApi.util.updateQueryData('getOpportunities', board, (draft) =>
            movedCard(draft, id, stage),
          ),
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
      invalidatesTags: (_result, error, { id }) =>
        error ? [] : [{ type: 'Lead', id }, 'LeadList'],
    }),
  }),
});

export const { useGetOpportunitiesQuery, useGetLostOpportunitiesQuery, useMoveStageMutation } =
  opportunitiesApi;
